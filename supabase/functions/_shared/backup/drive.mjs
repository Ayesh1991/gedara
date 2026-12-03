// A small Google Drive client for the backup (Phase 13), shared by the backup-run Edge Function and
// scripts/backup-setup.mjs. Plain JavaScript; `fetch` is passed in so tests can stand in for Google.
//
// Access is the owner's own Google sign-in with the narrow drive.file permission: Gedara can see and
// change only the files and folders it created itself, nothing else in the Drive. (A service account
// can't be used here: Google gives those no storage of their own.)

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files';
export const FOLDER_MIME = 'application/vnd.google-apps.folder';
export const SCOPE = 'https://www.googleapis.com/auth/drive.file';

/** A Drive error with Google's HTTP status, without echoing tokens or file contents. */
export class DriveError extends Error {
  /** @param {string} what @param {number} status @param {string} [reason] */
  constructor(what, status, reason) {
    super(`Google Drive: ${what} failed (${status}${reason ? `, ${reason}` : ''})`);
    this.status = status;
    this.reason = reason ?? null;
  }
}

/** @param {Response} r */
async function reasonOf(r) {
  try {
    const j = await r.json();
    return String(j?.error?.errors?.[0]?.reason ?? j?.error ?? j?.error_description ?? '').slice(0, 60) || undefined;
  } catch {
    return undefined;
  }
}

/** @param {string} s */
const q = (s) => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

/**
 * @param {{ clientId: string, clientSecret: string, refreshToken: string, fetch?: typeof fetch }} opts
 */
export function driveClient(opts) {
  const f = opts.fetch ?? globalThis.fetch;
  /** @type {{ token: string, until: number } | null} */
  let access = null;

  async function token() {
    if (access && Date.now() < access.until) return access.token;
    const r = await f(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: opts.clientId, client_secret: opts.clientSecret, refresh_token: opts.refreshToken, grant_type: 'refresh_token',
      }),
    });
    if (!r.ok) throw new DriveError('sign-in', r.status, await reasonOf(r));
    const j = await r.json();
    access = { token: j.access_token, until: Date.now() + Math.max(60, (j.expires_in ?? 3600) - 120) * 1000 };
    return access.token;
  }

  /** @param {string} url @param {RequestInit} [init] @param {string} what */
  async function call(what, url, init = {}) {
    const r = await f(url, { ...init, headers: { ...(init.headers ?? {}), Authorization: `Bearer ${await token()}` } });
    if (!r.ok) throw new DriveError(what, r.status, await reasonOf(r));
    return r;
  }

  return {
    token,

    /** Files (not folders) and folders Gedara made, in a folder (or anywhere with parent null), by exact name or all. */
    /** @param {{ parent?: string | null, name?: string, folders?: boolean }} where */
    async list(where) {
      const parts = ['trashed = false'];
      if (where.parent) parts.push(`'${q(where.parent)}' in parents`);
      if (where.name) parts.push(`name = '${q(where.name)}'`);
      parts.push(where.folders ? `mimeType = '${FOLDER_MIME}'` : `mimeType != '${FOLDER_MIME}'`);
      /** @type {Array<{ id: string, name: string, size?: string, createdTime: string }>} */
      const out = [];
      let page = '';
      do {
        const url = `${API}/files?${new URLSearchParams({
          q: parts.join(' and '), fields: 'nextPageToken, files(id, name, size, createdTime)', pageSize: '1000', spaces: 'drive',
          ...(page ? { pageToken: page } : {}),
        })}`;
        const j = await (await call('list', url)).json();
        out.push(...(j.files ?? []));
        page = j.nextPageToken ?? '';
      } while (page);
      return out;
    },

    /** The folder with this name under `parent` (or at the top), made when missing. */
    /** @param {string} name @param {string | null} parent */
    async folder(name, parent) {
      const found = await this.list({ parent, name, folders: true });
      if (found[0]) return found[0].id;
      const r = await call('make folder', `${API}/files?fields=id`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, mimeType: FOLDER_MIME, ...(parent ? { parents: [parent] } : {}) }),
      });
      return (await r.json()).id;
    },

    /** Upload bytes as a new file (resumable upload: works for any size). */
    /** @param {string} parent @param {string} name @param {Uint8Array<ArrayBuffer>} bytes @param {string} [mime] */
    async upload(parent, name, bytes, mime = 'application/octet-stream') {
      const start = await call('start upload', `${UPLOAD}?uploadType=resumable&fields=id`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(bytes.length) },
        body: JSON.stringify({ name, parents: [parent] }),
      });
      const where = start.headers.get('Location');
      if (!where) throw new DriveError('start upload', 500, 'no upload address');
      const r = await call('upload', where, { method: 'PUT', headers: { 'Content-Type': mime }, body: bytes });
      return (await r.json()).id;
    },

    /** @param {string} id */
    async download(id) {
      const r = await call('download', `${API}/files/${encodeURIComponent(id)}?alt=media`);
      return new Uint8Array(await r.arrayBuffer());
    },

    /** @param {string} id */
    async remove(id) {
      await call('delete', `${API}/files/${encodeURIComponent(id)}`, { method: 'DELETE' });
    },
  };
}
