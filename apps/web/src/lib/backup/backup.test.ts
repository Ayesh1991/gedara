import { describe, expect, it } from 'vitest';
import { backupName, buildBundle, parseBackupName, rawRows, readBundle, retention } from '@backup/bundle.mjs';
import { createKeyFile, decrypt, encrypt, gunzip, gzip, importPublicKey, openKeyFile, readHeader } from '@backup/envelope.mjs';
import { driveClient } from '@backup/drive.mjs';

// Few PBKDF2 rounds in tests only (the real key uses 600,000).
const ROUNDS = 1000;

describe('backup encryption', () => {
  it('the server locks with the public key; only the passphrase opens it', async () => {
    const { publicKey, keyFile } = await createKeyFile('correct horse battery', ROUNDS);
    expect(JSON.stringify(keyFile)).not.toContain('correct horse');
    const data = new TextEncoder().encode('Tea 100 · Bus 60 · ත්‍රීවීල් 350');
    const locked = await encrypt(data, await importPublicKey(publicKey), { kind: 'backup', created_at: '2026-12-03T21:00:00Z' });
    expect(new TextDecoder().decode(locked)).not.toContain('Tea 100');
    expect(readHeader(locked).header).toMatchObject({ v: 1, kind: 'backup', created_at: '2026-12-03T21:00:00Z' });
    const opened = await decrypt(locked, await openKeyFile(keyFile, 'correct horse battery'));
    expect(new TextDecoder().decode(opened.bytes)).toBe('Tea 100 · Bus 60 · ත්‍රීවීල් 350');
    await expect(openKeyFile(keyFile, 'wrong horse battery')).rejects.toThrow('wrong passphrase');
  });
  it('a changed byte, a changed header or another key is refused', async () => {
    const a = await createKeyFile('passphrase number one', ROUNDS);
    const b = await createKeyFile('passphrase number two', ROUNDS);
    const locked = await encrypt(new Uint8Array([1, 2, 3, 4]), await importPublicKey(a.publicKey), { kind: 'file' });
    const keyA = await openKeyFile(a.keyFile, 'passphrase number one');
    const flipped = locked.slice();
    flipped[flipped.length - 1]! ^= 1;
    await expect(decrypt(flipped, keyA)).rejects.toThrow('does not open');
    const head = new TextDecoder().decode(locked).replace('"kind":"file"', '"kind":"fake"');
    const relabelled = new Uint8Array([...new TextEncoder().encode(head.slice(0, head.indexOf('\n', 6) + 1)), ...locked.subarray(readHeader(locked).bodyStart)]);
    await expect(decrypt(relabelled, keyA)).rejects.toThrow('does not open');
    await expect(decrypt(locked, await openKeyFile(b.keyFile, 'passphrase number two'))).rejects.toThrow('does not open');
    expect(() => readHeader(new TextEncoder().encode('hello'))).toThrow('not a Gedara backup');
  });
  it('gzip round trip', async () => {
    const text = 'x'.repeat(100_000);
    const z = await gzip(new TextEncoder().encode(text));
    expect(z.length).toBeLessThan(1000);
    expect(new TextDecoder().decode(await gunzip(z))).toBe(text);
  });
});

describe('backup bundle', () => {
  const info = { created_at: '2026-12-03T21:00:00.000Z', household_id: '11111111-2222-3333-4444-555555555555', schema_version: 116, fn_version: 'test' };
  const tables = [
    { name: 'account', rows: 2, data: '[{"id":"a","name":"Cash — Didula"},{"id":"b","name":"BOC"}]' },
    { name: 'quick_entry', rows: 0, data: '[]' },
  ];
  it('reads back exactly what went in, table by table', async () => {
    const { text, manifest } = await buildBundle(info, tables, [{ id: 'u', email: 'a@b.c' }], [{ path: 'p', name: 'n.gbk', bytes: 3 }]);
    expect(manifest.tables.account?.rows).toBe(2);
    const back = await readBundle(text);
    expect(back.manifest.schema_version).toBe(116);
    expect(back.tables.get('account')!.text).toBe(tables[0]!.data);
    expect(back.tables.get('account')!.rows).toHaveLength(2);
    expect(back.users).toHaveLength(1);
    expect(back.files[0]).toMatchObject({ name: 'n.gbk' });
  });
  it('a changed row, a missing table or a wrong count is caught', async () => {
    const { text } = await buildBundle(info, tables, [], []);
    await expect(readBundle(text.replace('BOC', 'BOX'))).rejects.toThrow('checksum');
    await expect(readBundle(text.split('\n').filter((l) => !l.startsWith('{"table":"quick_entry"')).join('\n'))).rejects.toThrow('missing tables: quick_entry');
    await expect(readBundle('{"manifest":{"format":"other"}}')).rejects.toThrow('not a Gedara backup');
    // Postgres' json_agg puts line breaks between rows: the bundle refuses them rather than split a table.
    await expect(buildBundle(info, [{ name: 'account', rows: 2, data: '[{"a":1}, \n {"a":2}]' }], [], [])).rejects.toThrow('one line');
    const { text: withEscapes } = await buildBundle(info, [{ name: 'account', rows: 1, data: '[{"note":"line one\\nline two"}]' }], [], []);
    expect((await readBundle(withEscapes)).tables.get('account')!.rows[0]).toEqual({ note: 'line one\nline two' });
  });
});

describe('restore sends rows exactly as written', () => {
  it('splits a table into its rows without re-writing numbers, strings or nested values', () => {
    const text = '[{"a":100.00,"p":{"total":9000.50,"x":[1,{"y":"}{"}]}},{"s":"he said \\"hi\\" ] [ , {"},{"n":null}]';
    const rows = [...rawRows(text)];
    expect(rows).toEqual(['{"a":100.00,"p":{"total":9000.50,"x":[1,{"y":"}{"}]}}', '{"s":"he said \\"hi\\" ] [ , {"}', '{"n":null}']);
    expect([...rawRows('[]')]).toEqual([]);
  });
});

describe('backup names and thinning', () => {
  const hh = 'abcdef12-0000-0000-0000-000000000000';
  it('names carry the household and the UTC time', () => {
    const n = backupName(hh, new Date('2026-12-03T21:00:00Z'));
    expect(n).toBe('gedara-abcdef12-20261203-2100.gbk');
    expect(parseBackupName(n)?.at.toISOString()).toBe('2026-12-03T21:00:00.000Z');
    expect(parseBackupName('gedara-backup-key.json')).toBeNull();
  });
  it('keeps 7 daily, 8 weekly and 12 monthly, never another household’s or other files', () => {
    const files: Array<{ name: string }> = [];
    const start = Date.parse('2026-12-03T21:00:00Z');
    for (let d = 0; d < 400; d++) files.push({ name: backupName(hh, new Date(start - d * 86_400_000)) });
    files.push({ name: backupName('99999999-0000', new Date(start - 500 * 86_400_000)) }, { name: 'gedara-backup-key.json' });
    // a second, manual backup the same day: the newest of the day is kept
    files.push({ name: backupName(hh, new Date(start - 3_600_000)) });
    const { keep, remove } = retention(files, hh.slice(0, 8));
    const kept = keep.map((f: { name: string }) => f.name);
    expect(kept[0]).toBe('gedara-abcdef12-20261203-2100.gbk');
    expect(kept).toHaveLength(new Set(kept).size);
    expect(kept.length).toBeGreaterThanOrEqual(7 + 1);
    expect(kept.length).toBeLessThanOrEqual(7 + 8 + 12);
    expect(kept).toContain('gedara-abcdef12-20261127-2100.gbk'); // the 7th day back
    expect(kept).not.toContain('gedara-abcdef12-20261203-2000.gbk'); // same day, older
    expect(remove.map((f: { name: string }) => f.name)).not.toContain('gedara-backup-key.json');
    expect(remove.some((f: { name: string }) => f.name.startsWith('gedara-99999999'))).toBe(false);
    expect(keep.length + remove.length).toBe(401);
  });
});

describe('Drive client', () => {
  it('signs in once, uploads resumably and reports Google errors without tokens', async () => {
    const calls: string[] = [];
    const fake = (async (url: string | URL | Request, init?: RequestInit) => {
      const u = String(url);
      calls.push(`${init?.method ?? 'GET'} ${u.split('?')[0]}`);
      if (u.startsWith('https://oauth2.googleapis.com/token')) return Response.json({ access_token: 'at', expires_in: 3600 });
      if (u.includes('uploadType=resumable')) return new Response(null, { status: 200, headers: { Location: 'https://upload.example/session' } });
      if (u === 'https://upload.example/session') return Response.json({ id: 'file1234567890' });
      if (u.includes('/files/bad')) return Response.json({ error: { errors: [{ reason: 'notFound' }] } }, { status: 404 });
      return Response.json({ files: [] });
    }) as typeof fetch;
    const drive = driveClient({ clientId: 'c', clientSecret: 's', refreshToken: 'secret-refresh', fetch: fake });
    expect(await drive.upload('folder', 'x.gbk', new Uint8Array([1]))).toBe('file1234567890');
    await drive.list({ parent: 'folder' });
    expect(calls.filter((c) => c.includes('oauth2'))).toHaveLength(1);
    const err = await drive.remove('bad').catch((e: Error) => e);
    expect(String(err)).toContain('delete failed (404, notFound)');
    expect(String(err)).not.toContain('secret-refresh');
  });
});
