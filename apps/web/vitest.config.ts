import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify('0.0.0-test'),
    __GIT_SHA__: JSON.stringify('testsha'),
    __BUILD_TIME__: JSON.stringify('2026-01-01T00:00:00.000Z'),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@sms': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/sms'),
      '@push': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/push'),
      // Scanner-JSON schemas + ledger-v7 fingerprints shared with the drive-scan Edge Function. They
      // import zod, which must resolve to the app's copy from outside apps/web (Deno maps it itself).
      '@scan': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/scan'),
      // Kitchen-scale protocol (Zod) shared with the scale-ingest Edge Function and the simulator.
      '@scale': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/scale'),
      '@media': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/media'),
      '@home': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/home'),
      // Bin-scanner protocol (Phase 11) shared with the scanner-ingest Edge Function and the simulator.
      '@scanner': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/scanner'),
      '@match': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/match'),
      '@ai': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/ai'),
      '@ask': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/ask'),
      // Automatic backup (Phase 13): encryption, bundle and Drive client shared with backup-run and scripts/backup-*.mjs.
      '@backup': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/backup'),
      zod: path.resolve(import.meta.dirname, 'node_modules/zod'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
