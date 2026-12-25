import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import vercel from './vercel.json' with { type: 'json' };

// La vista previa usa las cabeceras de producción: si la CSP rompe algo, se ve en local.
const headers = Object.fromEntries(vercel.headers[0]!.headers.map((h) => [h.key, h.value]));

/** Escribe dist/sw.js con la lista de archivos compilados y una versión que cambia con ellos. */
function serviceWorker(): Plugin {
  let out = 'dist';
  return {
    name: 'carriluz-service-worker',
    apply: 'build',
    configResolved(config) {
      out = config.build.outDir;
    },
    closeBundle() {
      const files = readdirSync(out, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && f.name !== 'sw.js')
        .map((f) => relative(out, join(f.parentPath, f.name)).split(sep).join('/'))
        .sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(out, f)));
      const urls = files.map((f) => (f === 'index.html' ? '/' : `/${f}`));
      const source = readFileSync('src/sw.js', 'utf8')
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(urls));
      writeFileSync(join(out, 'sw.js'), source);
    },
  };
}

export default defineConfig({
  build: { target: 'es2022', assetsInlineLimit: 0 },
  preview: { headers },
  plugins: [serviceWorker()],
});
