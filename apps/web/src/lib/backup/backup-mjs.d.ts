// Types for the shared backup modules (plain JavaScript with JSDoc, see supabase/functions/_shared/backup).
declare module '@backup/envelope.mjs' {
  export function toB64(bytes: Uint8Array | ArrayBuffer): string;
  export function fromB64(b64: string): Uint8Array;
  export function importPublicKey(spkiB64: string): Promise<CryptoKey>;
  export function encrypt(bytes: Uint8Array, publicKey: CryptoKey, meta?: Record<string, unknown>): Promise<Uint8Array>;
  export function readHeader(blob: Uint8Array): { header: Record<string, unknown>; bodyStart: number };
  export function decrypt(blob: Uint8Array, privateKey: CryptoKey): Promise<{ header: Record<string, unknown>; bytes: Uint8Array }>;
  export function createKeyFile(passphrase: string, rounds?: number): Promise<{ publicKey: string; keyFile: Record<string, unknown> }>;
  export function openKeyFile(keyFile: unknown, passphrase: string): Promise<CryptoKey>;
  export function sha256(data: string | Uint8Array): Promise<string>;
  export function gzip(bytes: Uint8Array): Promise<Uint8Array>;
  export function gunzip(bytes: Uint8Array): Promise<Uint8Array>;
}
declare module '@backup/bundle.mjs' {
  export const FORMAT: string;
  export interface Manifest {
    format: string;
    v: number;
    created_at: string;
    household_id: string;
    schema_version: number;
    fn_version: string;
    tables: Record<string, { rows: number; sha256: string }>;
    users: number;
    files: number;
  }
  export function buildBundle(
    info: { created_at: string; household_id: string; schema_version: number; fn_version: string },
    tables: Array<{ name: string; rows: number; data: string }>,
    users: unknown[],
    files: unknown[],
  ): Promise<{ text: string; manifest: Manifest }>;
  export function readBundle(text: string): Promise<{ manifest: Manifest; tables: Map<string, { text: string; rows: unknown[] }>; users: Array<Record<string, unknown>>; files: Array<Record<string, unknown>> }>;
  export function backupName(household: string, at: Date): string;
  export function parseBackupName(name: string): { household8: string; at: Date } | null;
  export function retention<F extends { name: string }>(files: F[], household8: string): { keep: F[]; remove: F[] };
  export function rawRows(text: string): Generator<string>;
}
declare module '@backup/drive.mjs' {
  export const SCOPE: string;
  export const FOLDER_MIME: string;
  export class DriveError extends Error {
    status: number;
    reason: string | null;
  }
  export function driveClient(opts: { clientId: string; clientSecret: string; refreshToken: string; fetch?: typeof fetch }): {
    token(): Promise<string>;
    list(where: { parent?: string | null; name?: string; folders?: boolean }): Promise<Array<{ id: string; name: string; size?: string; createdTime: string }>>;
    folder(name: string, parent: string | null): Promise<string>;
    upload(parent: string, name: string, bytes: Uint8Array, mime?: string): Promise<string>;
    download(id: string): Promise<Uint8Array>;
    remove(id: string): Promise<void>;
  };
}
