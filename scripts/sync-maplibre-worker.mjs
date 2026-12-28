// Copies the MapLibre GL worker bundle from node_modules into /public so that
// it is served as a static asset. MapLibre v5+/v6 resolves its worker via
// `new URL('./maplibre-gl-worker.mjs', import.meta.url)` with a computed
// filename, which Turbopack cannot statically analyze — the worker would 404
// and no tiles would render. components/Map.tsx points the library at this
// file with setWorkerUrl().
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(root, 'noop.js'));

try {
  const pkgDir = dirname(require.resolve('maplibre-gl/package.json'));
  const src = join(pkgDir, 'dist', 'maplibre-gl-worker.mjs');
  if (!existsSync(src)) {
    console.warn('[sync-maplibre-worker] worker file not found in maplibre-gl dist, skipping');
    process.exit(0);
  }
  const dest = join(root, 'public', 'maplibre-gl-worker.mjs');
  mkdirSync(dirname(dest), { recursive: true });
  // Skip the write when content is unchanged so file watchers don't re-trigger
  const content = readFileSync(src);
  if (existsSync(dest) && readFileSync(dest).equals(content)) {
    console.log('[sync-maplibre-worker] up to date');
    process.exit(0);
  }
  copyFileSync(src, dest);
  console.log('[sync-maplibre-worker] copied maplibre-gl worker -> public/maplibre-gl-worker.mjs');
} catch (e) {
  console.warn('[sync-maplibre-worker] failed:', e.message);
}
