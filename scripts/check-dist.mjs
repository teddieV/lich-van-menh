// Chặn dữ liệu cá nhân lọt vào bản đưa lên web. Chạy tự động ở cuối `npm run build`.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Chỉ những loại tệp này được có trong dist; JSON, Markdown, .ics, source map đều bị chặn. */
const ALLOWED = new Set(['.html', '.js', '.css', '.woff', '.woff2', '.png', '.webp', '.webmanifest']);
const TEXT = new Set(['.html', '.js', '.css', '.webmanifest']);

/** Bỏ dấu nháy và khoảng trắng quanh dấu phẩy: danh sách sao viết kiểu nào cũng so được. */
const gon = (s) => s.normalize('NFC').replace(/["'`]/g, '').replace(/\s*,\s*/g, ',');

/** Các chuỗi chỉ có trong dữ liệu riêng: tên, ngày sinh, nơi sinh, mọi câu dài của Tổng quan năm và danh sách sao từng cung. */
export function privateTerms(profile, report, laSo = null) {
  const { name, birth } = profile;
  const [y, m, d] = birth.solar.split('-');
  const terms = [name, birth.solar, `${+d}/${+m}/${y}`, `${d}/${m}/${y}`, birth.place];
  const walk = (v) => {
    if (typeof v === 'string') v.length >= 20 && terms.push(v);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(report);
  // Cung chỉ có một, hai sao thì dễ trùng với bảng sao chung nên bỏ qua.
  for (const c of laSo ?? []) c.sao.length >= 3 && terms.push(c.sao.join(','));
  return [...new Set(terms.filter(Boolean))];
}

/** Danh sách lỗi, rỗng là sạch. Không in lại nội dung riêng tư vì log trên GitHub ai cũng xem được. */
export function checkDist(dir, terms) {
  const files = fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile());
  if (files.length === 0) return ['Thư mục build rỗng'];
  return files.flatMap((f) => {
    const file = path.join(f.parentPath, f.name);
    const ext = path.extname(f.name);
    if (!ALLOWED.has(ext)) return [`Tệp không được phép: ${path.relative(dir, file)}`];
    if (!TEXT.has(ext)) return [];
    const text = fs.readFileSync(file, 'utf8').replace(/\\u([0-9a-f]{4})/gi, (_, x) => String.fromCharCode(parseInt(x, 16)));
    const sach = gon(text);
    const n = terms.filter((t) => sach.includes(gon(t))).length;
    return n ? [`${path.relative(dir, file)} chứa ${n} chuỗi lấy từ dữ liệu cá nhân`] : [];
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const read = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null);
  const profile = read('data/profile.json');
  // Trên máy GitHub không có hồ sơ nên chỉ soát loại tệp; ở đó cũng không có gì riêng tư để lọt.
  const terms = profile ? privateTerms(profile, read('data/year-2027.json'), read('data/ho-so-app.json')?.laSo) : [];
  const errors = checkDist('dist', terms);
  if (errors.length) {
    console.error(`CHẶN: bản build có dữ liệu không được công khai\n- ${errors.join('\n- ')}`);
    process.exit(1);
  }
  console.log(`dist sạch: đã soát ${terms.length} chuỗi riêng tư`);
}
