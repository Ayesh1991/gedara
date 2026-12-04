// One-time setup of the automatic backup (Phase 13), for one Supabase project. Run on the PC.
//
//   node scripts/backup-setup.mjs staging|prod "C:\path\to\client_secret_….json"
//
// 1. Signs you in to Google in the browser with the narrow drive.file permission (Gedara can see and
//    change only what it made itself) and keeps the sign-in (refresh token) for the server.
// 2. Makes (or finds) the folder "Gedara backups" (prod) / "Gedara backups (staging)" in your Drive.
// 3. Makes your backup key from a passphrase you choose — or, when the folder already has one, opens
//    it with your passphrase. Only the PUBLIC half goes to the server; the private half stays locked
//    with your passphrase in the folder (gedara-backup-key.json) and in a copy next to this script's
//    working folder. Without the passphrase no backup can be opened, by anyone.
// 4. Stores GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET, GDRIVE_REFRESH_TOKEN, BACKUP_FOLDER_ID and
//    BACKUP_PUBLIC_KEY as Edge Function secrets of that project (Supabase CLI, through a temporary env
//    file that is deleted again). Nothing secret is printed.
import { execFile, execFileSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { SCOPE, driveClient } from '../supabase/functions/_shared/backup/drive.mjs';
import { createKeyFile, openKeyFile } from '../supabase/functions/_shared/backup/envelope.mjs';

/** @type {Record<string, string>} */
const refs = { staging: 'ebtvpsrehwdxepayqwma', prod: 'ltzlsxupcsamwtgqfejg' };
const KEY_NAME = 'gedara-backup-key.json';
const [target, clientPath] = process.argv.slice(2);
if (!refs[target] || !clientPath) {
  console.error('Usage: node scripts/backup-setup.mjs staging|prod "<path to the downloaded client_secret_….json>"');
  process.exit(2);
}

let client;
try {
  client = JSON.parse(readFileSync(clientPath, 'utf8'))?.installed;
} catch {
  // checked below
}
if (!client?.client_id || !client?.client_secret || !/\.apps\.googleusercontent\.com$/.test(client.client_id)) {
  console.error('That file is not a Google OAuth client of type "Desktop app" (it should start with {"installed": …}). Nothing was saved.');
  process.exit(2);
}

/** @param {string} prompt @param {boolean} hidden */
function ask(prompt, hidden = true) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    if (hidden) {
      /** @type {any} */ (rl)._writeToOutput = (/** @type {string} */ s) => {
        if (s.startsWith(prompt)) process.stdout.write(prompt);
      };
    }
    rl.question(prompt, (a) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(String(a));
    });
  });
}

/** @param {string} url */
function openBrowser(url) {
  const [cmd, cmdArgs] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  execFile(cmd, /** @type {string[]} */ (cmdArgs), () => undefined);
}

// ── 1 · Google sign-in (loopback + PKCE) ──────────────────────────────────────
const verifier = randomBytes(32).toString('base64url');
const challenge = createHash('sha256').update(verifier).digest('base64url');
const state = randomBytes(16).toString('hex');
/** @type {(v: string) => void} */
let gotCode = () => undefined;
const codePromise = new Promise((resolve) => (gotCode = resolve));
const server = http.createServer((req, res) => {
  const u = new URL(req.url ?? '/', 'http://127.0.0.1');
  const code = u.searchParams.get('code');
  const ok = code && u.searchParams.get('state') === state;
  res.writeHead(ok ? 200 : 400, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(ok
    ? '<h2>Gedara backup is connected to Google Drive.</h2><p>You can close this tab and go back to the PowerShell window.</p>'
    : `<h2>Google did not give permission (${u.searchParams.get('error') ?? 'no code'}).</h2><p>Go back to the PowerShell window.</p>`);
  if (ok) gotCode(code);
  else if (u.searchParams.get('error')) gotCode('');
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(undefined)));
const port = /** @type {import('node:net').AddressInfo} */ (server.address()).port;
const redirect = `http://127.0.0.1:${port}`;
const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
  client_id: client.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPE, access_type: 'offline',
  prompt: 'consent', code_challenge: challenge, code_challenge_method: 'S256', state,
})}`;
console.log('\nA browser window opens for Google. Choose your account and allow "See, edit, create and delete only the specific Google Drive files you use with this app".');
console.log(`If no window opens, copy this address into the browser:\n${authUrl}\n`);
openBrowser(authUrl);
const code = await codePromise;
server.close();
if (!code) {
  console.error('Google did not give permission. Nothing was saved.');
  process.exit(1);
}
const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    code, client_id: client.client_id, client_secret: client.client_secret, redirect_uri: redirect,
    grant_type: 'authorization_code', code_verifier: verifier,
  }),
});
const tokens = await tokenRes.json().catch(() => ({}));
if (!tokenRes.ok || !tokens.refresh_token) {
  console.error(`Google sign-in did not finish (${tokens.error ?? tokenRes.status}). If it says the app already has access, remove "Gedara backup" at https://myaccount.google.com/permissions and run this again. Nothing was saved.`);
  process.exit(1);
}
console.log('Signed in to Google.');

// ── 2 · The folder ───────────────────────────────────────────────────────────
const drive = driveClient({ clientId: client.client_id, clientSecret: client.client_secret, refreshToken: tokens.refresh_token });
const folderName = target === 'prod' ? 'Gedara backups' : 'Gedara backups (staging)';
const folder = await drive.folder(folderName, null);
console.log(`Drive folder: "${folderName}".`);

// ── 3 · The key ──────────────────────────────────────────────────────────────
let publicKey;
const localCopy = path.resolve(`gedara-backup-key-${target}.json`);
const [existing] = await drive.list({ parent: folder, name: KEY_NAME });
if (existing) {
  const keyFile = JSON.parse(new TextDecoder().decode(await drive.download(existing.id)));
  for (let tries = 0; ; tries++) {
    try {
      await openKeyFile(keyFile, await ask('This folder already has a backup key. Its passphrase: '));
      break;
    } catch {
      if (tries >= 2) {
        console.error('Wrong passphrase three times. Nothing was saved.');
        process.exit(1);
      }
      console.log('Wrong passphrase, try again.');
    }
  }
  publicKey = keyFile.public_key;
  if (!existsSync(localCopy)) writeFileSync(localCopy, JSON.stringify(keyFile, null, 2));
  console.log('The existing key is kept.');
} else {
  console.log('\nChoose the backup passphrase. At least 12 characters; a few unrelated words are easy to remember.');
  console.log('WRITE IT DOWN and keep it with your important papers: without it no backup can ever be opened.');
  let pass = '';
  for (;;) {
    pass = await ask('Passphrase: ');
    if (pass.trim().length < 12) {
      console.log('Too short: at least 12 characters.');
      continue;
    }
    if ((await ask('Again: ')) !== pass) {
      console.log('The two did not match, start again.');
      continue;
    }
    break;
  }
  const made = await createKeyFile(pass);
  publicKey = made.publicKey;
  await drive.upload(folder, KEY_NAME, new TextEncoder().encode(JSON.stringify(made.keyFile, null, 2)), 'application/json');
  writeFileSync(localCopy, JSON.stringify(made.keyFile, null, 2));
  console.log(`Key made: in the Drive folder as ${KEY_NAME}, and a copy at ${localCopy} (both locked with the passphrase).`);
}

// ── 4 · Secrets ──────────────────────────────────────────────────────────────
const dir = mkdtempSync(path.join(tmpdir(), 'gedara-backup-'));
const envFile = path.join(dir, 'backup.env');
writeFileSync(envFile, [
  `GDRIVE_CLIENT_ID=${client.client_id}`, `GDRIVE_CLIENT_SECRET=${client.client_secret}`, `GDRIVE_REFRESH_TOKEN=${tokens.refresh_token}`,
  `BACKUP_FOLDER_ID=${folder}`, `BACKUP_PUBLIC_KEY=${publicKey}`, '',
].join('\n'), { mode: 0o600 });
const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
console.log(`\nSaving the backup settings on ${target} (${refs[target]}) …`);
try {
  // Supabase CLI pinned like the other scripts (2.122.0 has no Windows build).
  execFileSync(npx, ['--yes', 'supabase@2.121.0', 'secrets', 'set', '--project-ref', refs[target], '--env-file', envFile], {
    stdio: ['ignore', 'ignore', 'inherit'], shell: process.platform === 'win32',
  });
} catch {
  console.error('The Supabase CLI could not save the settings (are you logged in? `npx supabase login`). Run this again.');
  process.exitCode = 1;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
if (!process.exitCode) {
  console.log('Done. Next: deploy the backup-run function (if not yet), then in Gedara: Settings › Backup › switch on › Back up now.');
}
