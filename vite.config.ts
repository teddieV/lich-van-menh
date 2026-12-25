import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

/** Ghi sw.js kèm danh sách tệp cần lưu sẵn. Bỏ .woff vì trình duyệt nào chạy được service worker cũng đọc .woff2. */
const serviceWorker = (): Plugin => ({
  name: 'service-worker',
  apply: 'build',
  enforce: 'post',
  generateBundle(_, bundle) {
    const hash = createHash('sha256');
    const publicFiles = fs.readdirSync('public').sort();
    for (const f of publicFiles) hash.update(fs.readFileSync(`public/${f}`));
    for (const name of Object.keys(bundle).sort()) {
      const item = bundle[name]!;
      hash.update(name).update(item.type === 'asset' ? item.source : item.code);
    }
    const built = Object.keys(bundle).filter((f) => !f.endsWith('.woff') && f !== 'index.html');
    const files = ['./', ...built, ...publicFiles];
    const source = fs.readFileSync('src/sw.js', 'utf8');
    hash.update(source);
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source: `const VERSION = '${hash.digest('hex').slice(0, 12)}';\nconst FILES = ${JSON.stringify(files)};\n${source}`,
    });
  },
});

// Đường dẫn tương đối: chạy được dù repo đặt tên gì.
export default defineConfig({ base: './', plugins: [serviceWorker()] });
