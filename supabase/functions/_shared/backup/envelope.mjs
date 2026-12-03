// Gedara backup encryption (Phase 13). Plain JavaScript with WebCrypto only, so the very same code
// runs in the backup-run Edge Function (Deno), in scripts/backup-*.mjs on the PC (Node 20+) and in
// the app's tests.
//
// Two keys:
//   * A key pair made once on the owner's PC (scripts/backup-setup.mjs). The server keeps only the
//     PUBLIC half (Edge secret BACKUP_PUBLIC_KEY): it can lock backups but never open them, so a
//     leaked server secret does not open old backups.
//   * The PRIVATE half is locked with the owner's passphrase (PBKDF2-SHA256, 600,000 rounds →
//     AES-256-GCM) and kept as gedara-backup-key.json in the Drive folder and on the PC. Without the
//     passphrase it is useless; without it the backups can't be opened by anyone, the owner included.
// Each backup or file is locked with a fresh one-time key (ECDH P-256 with the public key → HKDF-
// SHA256 → AES-256-GCM); the header that says how is authenticated too.
//
// File format: "GDBK1\n" + header JSON + "\n" + ciphertext.

const MAGIC = 'GDBK1';
const KDF_ROUNDS = 600_000;
const INFO = new TextEncoder().encode('gedara-backup-v1');
const enc = new TextEncoder();
const dec = new TextDecoder();
const subtle = globalThis.crypto.subtle;

/** @param {Uint8Array | ArrayBuffer} bytes */
export function toB64(bytes) {
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let s = '';
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
}

/** @param {string} b64 @returns {Uint8Array<ArrayBuffer>} */
export function fromB64(b64) {
  const s = atob(b64);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
}

const random = (/** @type {number} */ n) => globalThis.crypto.getRandomValues(new Uint8Array(new ArrayBuffer(n)));

/** The public key as Edge secret text → CryptoKey. @param {string} spkiB64 */
export async function importPublicKey(spkiB64) {
  return subtle.importKey('spki', fromB64(spkiB64), { name: 'ECDH', namedCurve: 'P-256' }, true, []);
}

/** @param {CryptoKey} ecdhPrivate @param {CryptoKey} ecdhPublic @param {Uint8Array<ArrayBuffer>} salt */
async function aesKey(ecdhPrivate, ecdhPublic, salt) {
  const shared = await subtle.deriveBits({ name: 'ECDH', public: ecdhPublic }, ecdhPrivate, 256);
  const hkdf = await subtle.importKey('raw', shared, 'HKDF', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt, info: INFO }, hkdf, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/**
 * Lock bytes for the owner. @param {Uint8Array<ArrayBuffer>} bytes @param {CryptoKey} publicKey
 * @param {Record<string, unknown>} [meta] small, non-secret facts kept readable in the header (kind, date)
 */
export async function encrypt(bytes, publicKey, meta = {}) {
  const eph = /** @type {CryptoKeyPair} */ (await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']));
  const salt = random(16);
  const iv = random(12);
  const header = JSON.stringify({
    v: 1, alg: 'ECDH-P256+HKDF-SHA256+AES-256-GCM', epk: toB64(await subtle.exportKey('spki', eph.publicKey)),
    salt: toB64(salt), iv: toB64(iv), ...meta,
  });
  const key = await aesKey(eph.privateKey, publicKey, salt);
  const head = enc.encode(`${MAGIC}\n${header}\n`);
  const body = new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: head }, key, bytes));
  const out = new Uint8Array(head.length + body.length);
  out.set(head, 0);
  out.set(body, head.length);
  return out;
}

/** The readable header of a locked file (no key needed). @param {Uint8Array<ArrayBuffer>} blob */
export function readHeader(blob) {
  const nl1 = blob.indexOf(10);
  const nl2 = nl1 < 0 ? -1 : blob.indexOf(10, nl1 + 1);
  if (nl1 !== MAGIC.length || nl2 < 0 || dec.decode(blob.subarray(0, nl1)) !== MAGIC) {
    throw new Error('not a Gedara backup file');
  }
  const header = JSON.parse(dec.decode(blob.subarray(nl1 + 1, nl2)));
  if (header?.v !== 1) throw new Error('unknown backup format version');
  return { header, bodyStart: nl2 + 1 };
}

/** Open a locked file with the private key. @param {Uint8Array<ArrayBuffer>} blob @param {CryptoKey} privateKey */
export async function decrypt(blob, privateKey) {
  const { header, bodyStart } = readHeader(blob);
  const epk = await importPublicKey(header.epk);
  const key = await aesKey(privateKey, epk, fromB64(header.salt));
  try {
    const plain = await subtle.decrypt({ name: 'AES-GCM', iv: fromB64(header.iv), additionalData: blob.subarray(0, bodyStart) }, key, blob.subarray(bodyStart));
    return { header, bytes: new Uint8Array(plain) };
  } catch {
    throw new Error('the file does not open with this key (wrong key, or the file is damaged)');
  }
}

/** @param {string} passphrase @param {Uint8Array<ArrayBuffer>} salt @param {number} rounds */
async function passKey(passphrase, salt, rounds) {
  const base = await subtle.importKey('raw', enc.encode(passphrase.normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/**
 * Make the owner's key pair (once). Returns the public key for the server and the key file (the
 * private key locked with the passphrase). @param {string} passphrase @param {number} [rounds]
 */
export async function createKeyFile(passphrase, rounds = KDF_ROUNDS) {
  const pair = /** @type {CryptoKeyPair} */ (await subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']));
  const publicKey = toB64(await subtle.exportKey('spki', pair.publicKey));
  const pkcs8 = new Uint8Array(await subtle.exportKey('pkcs8', pair.privateKey));
  const salt = random(16);
  const iv = random(12);
  const wrapped = await subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(publicKey) }, await passKey(passphrase, salt, rounds), pkcs8);
  return {
    publicKey,
    keyFile: {
      format: 'gedara-backup-key', v: 1, created_at: new Date().toISOString(), public_key: publicKey,
      kdf: { alg: 'PBKDF2-SHA256', rounds, salt: toB64(salt) }, iv: toB64(iv), private_key: toB64(new Uint8Array(wrapped)),
    },
  };
}

/** Unlock the private key from the key file. @param {any} keyFile @param {string} passphrase */
export async function openKeyFile(keyFile, passphrase) {
  if (keyFile?.format !== 'gedara-backup-key' || keyFile?.v !== 1) throw new Error('not a Gedara backup key file');
  let pkcs8;
  try {
    pkcs8 = await subtle.decrypt(
      { name: 'AES-GCM', iv: fromB64(keyFile.iv), additionalData: enc.encode(keyFile.public_key) },
      await passKey(passphrase, fromB64(keyFile.kdf.salt), keyFile.kdf.rounds),
      fromB64(keyFile.private_key),
    );
  } catch {
    throw new Error('wrong passphrase');
  }
  return subtle.importKey('pkcs8', pkcs8, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
}

/** SHA-256 of text or bytes, hex. @param {string | Uint8Array<ArrayBuffer>} data */
export async function sha256(data) {
  const bytes = typeof data === 'string' ? enc.encode(data) : data;
  return [...new Uint8Array(await subtle.digest('SHA-256', bytes))].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** @param {Uint8Array<ArrayBuffer>} bytes */
export async function gzip(bytes) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
}

/** @param {Uint8Array<ArrayBuffer>} bytes */
export async function gunzip(bytes) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
}
