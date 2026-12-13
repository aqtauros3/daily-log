import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * After the build, write the list of output files into dist/sw.js so the
 * service worker can precache the whole app on install (offline from the
 * first visit). The cache version is a hash of that list, so each deploy
 * with changed files gets a fresh cache.
 */
function precacheManifest(): Plugin {
  return {
    name: 'precache-manifest',
    apply: 'build',
    closeBundle() {
      const dist = 'dist';
      const walk = (dir: string): string[] =>
        readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]));
      const files = walk(dist)
        .map((f) => relative(dist, f).split('\\').join('/'))
        .filter((f) => f !== 'sw.js' && f !== 'index.html')
        .sort();
      const urls = ['./', ...files.map((f) => `./${f}`)];
      const version = createHash('sha256').update(urls.join('\n')).digest('hex').slice(0, 10);
      const sw = join(dist, 'sw.js');
      writeFileSync(sw, readFileSync(sw, 'utf8')
        .replace('self.__PRECACHE__', JSON.stringify(urls))
        .replace('self.__VERSION__', JSON.stringify(version)));
    },
  };
}

// Served from https://aqtauros3.github.io/daily-log/ on GitHub Pages.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/daily-log/' : '/',
  plugins: [react(), precacheManifest()],
}));
