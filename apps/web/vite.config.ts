import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};

function gitSha(): string {
  const fromVercel = process.env.VERCEL_GIT_COMMIT_SHA;
  if (fromVercel) return fromVercel.slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'nogit';
  }
}

const APP_VERSION = pkg.version;

export default defineConfig({
  // .env.local lives at the repo root (one file for web, scripts and e2e).
  envDir: path.resolve(import.meta.dirname, '../..'),
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
    __GIT_SHA__: JSON.stringify(gitSha()),
    __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      // Bank-SMS parsers shared with the sms-ingest Edge Function (plain TS, no imports).
      '@sms': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/sms'),
      // Web Push helpers shared with the attention-push Edge Function (plain TS, no imports).
      '@push': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/push'),
      // Scanner-JSON schemas + ledger-v7 fingerprints shared with the drive-scan Edge Function. They
      // import zod, which must resolve to the app's copy from outside apps/web (Deno maps it itself).
      '@scan': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/scan'),
      // Kitchen-scale protocol (Zod) shared with the scale-ingest Edge Function and the simulator.
      '@scale': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/scale'),
      '@media': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/media'),
      // Home Assistant bridge protocol (Phase 8) shared with the home-agent Edge Function and the simulator.
      '@home': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/home'),
      // Bin-scanner protocol (Phase 11) shared with the scanner-ingest Edge Function and the simulator.
      '@scanner': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/scanner'),
      // Matching engines (bill line → product, bank alert → ledger) shared with the match-agent Edge Function (Phase 9b).
      '@match': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/match'),
      // AI gateway (Phase 9b): only its pure parts (guard, schemas) are used by the app's tests.
      '@ai': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/ai'),
      // Ask Gedara (Phase 10): the plan's tool list and Zod, shared with the ask-gedara Edge Function.
      '@ask': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/ask'),
      // Automatic backup (Phase 13): encryption, bundle and Drive client shared with backup-run and scripts/backup-*.mjs.
      '@backup': path.resolve(import.meta.dirname, '../../supabase/functions/_shared/backup'),
      zod: path.resolve(import.meta.dirname, 'node_modules/zod'),
    },
  },
  // jsquash locates its .wasm with new URL(…, import.meta.url); pre-bundling would break that path.
  optimizeDeps: { exclude: ['@jsquash/webp'] },
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'autoUpdate',
      injectRegister: false,
      injectManifest: {
        // The list only warms the NetworkFirst cache on install; nothing is served cache-first.
        globPatterns: ['index.html', 'assets/*.{js,css}', 'assets/zxing_reader-*.wasm', '*.{png,svg,ico}'],
        // The label-PDF builder (pdf-lib + fontkit, ~1 MB) is only for the Labels screen: fetched on use.
        globIgnores: ['assets/pdf-*.js'],
        buildPlugins: {
          vite: [
            {
              name: 'gedara-sw-version',
              config: () => ({ define: { __APP_VERSION__: JSON.stringify(APP_VERSION) } }),
            },
          ],
        },
      },
      manifest: {
        name: 'Gedara',
        short_name: 'Gedara',
        description: 'Household ledger, pantry and things',
        lang: 'en',
        // Phase 12: a stable id, so "Quick spend" (public/quick.webmanifest, id /quick) is a second app.
        id: '/',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#05070F',
        theme_color: '#05070F',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        // Android: long-press the Gedara icon → Quick spend (and drag it out as its own icon).
        shortcuts: [
          {
            name: 'Quick spend',
            short_name: 'Quick spend',
            description: 'Enter a cash expense',
            url: '/quick?src=shortcut',
            icons: [{ src: 'quick-192x192.png', sizes: '192x192', type: 'image/png' }],
          },
        ],
        // Android: "Share → Gedara" from the Claude app (a bill's JSON text or a .json file). The
        // service worker takes the POST, keeps the text for one read and opens Money › Import.
        share_target: {
          action: '/share-target',
          method: 'POST',
          enctype: 'multipart/form-data',
          params: {
            title: 'title',
            text: 'text',
            url: 'url',
            files: [{ name: 'files', accept: ['application/json', 'text/plain', '.json', '.txt', 'audio/*', '.mp3', '.m4a', '.flac', '.ogg', '.opus', '.wav'] }],
          },
        },
      },
      devOptions: { enabled: false },
    }),
  ],
});
