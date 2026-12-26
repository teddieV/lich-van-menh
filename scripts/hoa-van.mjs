// Vẽ hoa văn mộc bản bằng SVG rồi nhờ Edge hoặc Chrome in ra WebP trong src/hoa-van.
// Chỉ cần chạy lại khi đổi hình: npm run hoa-van
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const C = { paper: '#f2e8d3', card: '#fbf6ea', ink: '#1c1915', great: '#1f5a3f', moon: '#c79a3b', good: '#2e6a4e', bad: '#a33526', deep: '#7e2519', rose: '#f0c3ad', cham: '#2f3f6b', nau: '#6b4420' };
const f = (n) => n.toFixed(1);

const FILTERS = `
<filter id="grain" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".014 .42" numOctaves="3" seed="21" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 10 0 0 0 -2.15" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
<filter id="stamp" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="4" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".05 .55" numOctaves="3" seed="9" result="g"/><feColorMatrix in="g" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 11 0 0 0 -2.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>`;

const petal = (x, y, a, L, W, fill, line, sw) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${a})"><path d="M0 0C${-W} ${-L * 0.3} ${-W} ${-L * 0.72} 0 ${-L}C${W} ${-L * 0.72} ${W} ${-L * 0.3} 0 0Z" fill="${fill}" stroke="${line}" stroke-width="${sw}" stroke-linejoin="round"/>${[-0.42, 0, 0.42].map((k) => `<path d="M${k * W * 0.5} ${-L * 0.3}Q${k * W * 1.15} ${-L * 0.6} ${k * W * 0.35} ${-L * (k ? 0.78 : 0.84)}" stroke="${line}" stroke-width="${sw * 0.6}" fill="none" stroke-linecap="round"/>`).join('')}</g>`;

/** Bông sen: ba lớp cánh, lớp sau vẽ trước. */
const lotus = (x, y, s, fill, line, sw) =>
  [[[-52, 52, -27, 27, 0], 1.02, 0.25], [[-86, 86, -64, 64], 0.92, 0.21], [[-38, 38, -13, 13], 0.7, 0.21]]
    .flatMap(([angles, l, w]) => angles.map((a) => petal(x, y, a, s * l, s * w, fill, line, sw))).join('');

/** Nụ sen ba cánh. */
const bud = (x, y, s, fill, line, sw) => [-16, 16, 0].map((a) => petal(x, y, a, s, s * 0.24, fill, line, sw)).join('');

function leaf(x, y, rx, ry, fill, line, sw) {
  let edge = '';
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * 2 * Math.PI;
    const k = 1 + 0.05 * Math.sin(t * 9) + 0.025 * Math.sin(t * 4 + 1);
    edge += `${i ? 'L' : 'M'}${f(x + Math.cos(t) * rx * k)} ${f(y + Math.sin(t) * ry * k)}`;
  }
  let veins = '';
  for (let i = 0; i < 13; i++) {
    const t = (i / 13) * 2 * Math.PI + 0.2;
    veins += `M${f(x + Math.cos(t) * rx * 0.12)} ${f(y - ry * 0.12 + Math.sin(t) * ry * 0.12)}Q${f(x + Math.cos(t + 0.12) * rx * 0.5)} ${f(y + Math.sin(t + 0.12) * ry * 0.5)} ${f(x + Math.cos(t) * rx * 0.86)} ${f(y + Math.sin(t) * ry * 0.86)}`;
  }
  return `<path d="${edge}Z" fill="${fill}" stroke="${line}" stroke-width="${sw}"/><path d="${veins}" stroke="${line}" stroke-width="${sw * 0.7}" fill="none" stroke-linecap="round"/>`;
}
const stem = (x1, y1, x2, y2, c) => `<path d="M${x1} ${y1}Q${(x1 + x2) / 2 + 8} ${(y1 + y2) / 2} ${x2} ${y2}" stroke="${c}" stroke-width="3" fill="none"/>`;

const spiral = (x, y, r, m, line, sw) => {
  let d = '';
  for (let t = 0; t <= 38; t++) {
    const a = t * 0.36 - 1.2;
    const q = r * (0.8 - (0.72 * t) / 38);
    d += `${t ? 'L' : 'M'}${f(x + m * Math.cos(a) * q)} ${f(y - r * 0.06 + Math.sin(a) * q)}`;
  }
  return `<path d="${d}" fill="none" stroke="${line}" stroke-width="${sw}" stroke-linecap="round"/>`;
};
const scale = (x, y, s, fill, line, sw) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="${fill}" stroke="${line}" stroke-width="${sw}"/>` +
  [0.72, 0.45, 0.2].map((q) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * q)}" fill="none" stroke="${line}" stroke-width="${sw * 0.8}"/>`).join('');

/** Sóng dâng cao dần về hai mép, ngọn sóng cuộn xoắn. */
function swell(w, H, s, fill, crest, line, sw) {
  const top = (x) => H - 34 - 92 * Math.pow(Math.abs(x - w / 2) / (w / 2), 1.7) - 7 * Math.sin(x / 19);
  const items = [];
  for (let x = -s, c = 0; x < w + s * 2; x += s, c++) {
    let first = true;
    for (let y = top(x) + (c % 2 ? s * 0.5 : 0); y < H + s; y += s) {
      items.push([x, y + s, first && c % 2 === 0]);
      first = false;
    }
  }
  items.sort((a, b) => a[1] - b[1]);
  const body = items.map(([x, y, isCrest]) => {
    if (!isCrest) return scale(x, y, s, fill, line, sw);
    const r = s * 1.16;
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${crest}" stroke="${line}" stroke-width="${sw}"/>${spiral(x, y, r, x < w / 2 ? 1 : -1, line, sw * 1.1)}`;
  });
  const drops = [[22, -26, 4], [44, -20, 2.6], [70, -22, 3.4], [w - 20, -28, 4], [w - 48, -20, 3], [w - 76, -22, 2.4]];
  return body.join('') + drops.map(([x, y, q]) => `<circle cx="${x}" cy="${f(top(x) + y)}" r="${q}" fill="${line}"/>`).join('');
}

/** Dải sóng vảy cá thấp, đều. */
function waves(w, rows, s, fill, line, sw) {
  let o = '';
  for (let r = 0; r < rows; r++) for (let x = r % 2 ? 0 : -s; x < w + s * 2; x += s * 2) o += scale(x, 4 + r * s * 0.5 + s, s, fill, line, sw);
  return o;
}

/** Đám mây: nhiều búp hợp thành một khối đáy phẳng, búp lớn có móc cuộn, hai bên là vệt mây dài. */
function cloud(x, y, s, m, fill, line, sw) {
  const puffs = [[-1.75, 0.3], [-1.05, 0.55], [-0.1, 0.92], [0.85, 0.62], [1.6, 0.34]].map(([dx, r]) => [x + m * dx * s, y - r * s * 0.55, r * s]);
  const circles = (attrs, grow) => puffs.map(([cx, cy, r]) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r + grow)}" ${attrs}/>`).join('');
  const hook = ([cx, cy, r], k) => {
    let d = '';
    for (let t = 0; t <= 24; t++) {
      const a = -2.7 + t * 0.24;
      const q = r * (0.7 - (0.42 * t) / 24);
      d += `${t ? 'L' : 'M'}${f(cx + m * k * Math.cos(a) * q)} ${f(cy + Math.sin(a) * q)}`;
    }
    return `<path d="${d}" fill="none" stroke="${line}" stroke-width="${sw}" stroke-linecap="round"/>`;
  };
  const id = `c${Math.round(x)}`;
  return `<clipPath id="${id}"><rect x="0" y="0" width="390" height="${y}"/></clipPath><g clip-path="url(#${id})">${circles(`fill="${line}"`, sw / 2)}${circles(`fill="${fill}"`, -sw / 2)}${hook(puffs[2], 1)}${hook(puffs[1], -1)}${hook(puffs[3], 1)}</g>` +
    `<path d="M${f(x - s * 2.7)} ${y}H${f(x + s * 2.7)}M${f(x + m * s * 2.1)} ${f(y - 7)}h${f(m * s * 0.9)}M${f(x - m * s * 2.2)} ${f(y - 5)}h${f(-m * s * 0.5)}" stroke="${line}" stroke-width="${sw}" stroke-linecap="round" fill="none"/>`;
}

const W = 390;
const H = 396;
const HT = 196; // mảng màu của lịch tháng
/** Mảng màu tràn mép trên. Lớp lót đặc phía trên để chữ nhỏ không bị vân gỗ cắt qua. */
function plate(color, art, h = H, edge = `M-6 -6H396V${h}Q360 ${h + 5} 330 ${h - 1}T260 ${h + 2}T190 ${h - 2}T110 ${h + 3}T40 ${h - 1}T-6 ${h + 2}Z`, dac = [0.68, 0.9]) {
  return [W, h + 10, 2.5, `<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="${dac[0]}" stop-color="#fff"/><stop offset="${dac[1]}" stop-color="#000"/></linearGradient><mask id="solid" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="250"><rect width="390" height="250" fill="url(#fade)"/></mask><clipPath id="edge"><path d="${edge}"/></clipPath>
<rect width="390" height="250" fill="${color}" mask="url(#solid)"/><g filter="url(#grain)"><path d="${edge}" fill="${color}"/><g clip-path="url(#edge)">${art}</g></g>`];
}

const pond = [
  stem(64, H + 4, 57, H - 82, C.card), stem(330, H + 4, 340, H - 112, C.card), stem(196, H + 6, 196, H - 20, C.card),
  leaf(20, H - 34, 74, 24, C.good, C.card, 2), leaf(372, H - 40, 80, 26, C.good, C.card, 2), leaf(196, H - 6, 86, 18, C.good, C.card, 2),
  lotus(58, H - 74, 52, C.rose, C.great, 2.2), lotus(338, H - 104, 56, C.rose, C.great, 2.2),
  `<path d="M-4 ${H - 8}Q40 ${H - 14} 90 ${H - 8}T190 ${H - 8}T290 ${H - 8}T396 ${H - 9}" stroke="${C.card}" stroke-width="2" fill="none"/>`,
].join('');

/** Đầm sen lúc trời vàng, chỉ cao nửa mảng để chừa chỗ cho tên tháng. */
const pondThang = [
  stem(330, HT + 4, 322, HT - 62, C.great), stem(270, HT, 268, HT - 34, C.great), stem(60, HT, 58, HT - 20, C.great),
  leaf(378, HT - 26, 70, 22, C.great, C.moon, 2), leaf(212, HT - 10, 74, 17, C.great, C.moon, 2), leaf(18, HT - 14, 72, 20, C.great, C.moon, 2),
  lotus(322, HT - 52, 56, C.card, C.bad, 2.2), bud(268, HT - 28, 40, C.card, C.bad, 2), bud(66, HT - 14, 30, C.card, C.bad, 1.8),
].join('');
const mepThang = `M-6 -6H396V${HT}Q350 ${HT + 4} 310 ${HT - 1}T220 ${HT + 2}T120 ${HT - 2}T40 ${HT + 2}T-6 ${HT}Z`;

/** Mặt trời son mang tên năm Đinh Mùi, mọc trên sóng: hình của lịch năm. */
const chuNam = ['丁', '未'].map((c, i) => `<text x="318" y="${92 + i * 36}" font-family="H" font-size="36" font-weight="700" text-anchor="middle" fill="${C.card}" stroke="${C.card}" stroke-width=".6">${c}</text>`).join('');
const binhMinh = [
  `<circle cx="318" cy="94" r="56" fill="${C.bad}"/><circle cx="318" cy="94" r="50" fill="none" stroke="${C.card}" stroke-width="1.8"/>`, chuNam,
  `<g transform="translate(0 ${HT - 52})">${waves(W, 5, 19, C.great, C.card, 1.8)}</g>`,
].join('');

/** Đêm trăng với bốn ngôi sao, mỗi sao một hệ: hình của Tổng quan. */
const sao4 = (x, y, r) => `<path d="M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}Z" fill="${C.card}"/>`;
const demTrang = [
  `<circle cx="322" cy="92" r="48" fill="${C.moon}"/><circle cx="322" cy="92" r="42" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`,
  sao4(292, 28, 9), sao4(366, 26, 10), sao4(262, 128, 8), sao4(378, 148, 10),
  cloud(338, HT - 34, 21, -1, C.ink, C.card, 1.8), cloud(60, HT - 10, 22, 1, C.ink, C.card, 1.8), cloud(214, HT - 14, 16, 1, C.ink, C.card, 1.8),
].join('');

/** Thuyền buồm chở lịch đi xa: hình của Xuất lịch. */
const buom = (d, gan) => `<path d="${d}" fill="${C.card}" stroke="${C.cham}" stroke-width="2" stroke-linejoin="round"/><path d="${gan}" stroke="${C.bad}" stroke-width="2.2" fill="none"/>`;
const thuyen = [
  `<circle cx="366" cy="36" r="15" fill="${C.moon}"/>`,
  `<path d="M306 30V${HT - 50}M268 66V${HT - 50}" stroke="${C.card}" stroke-width="3.5"/>`,
  buom(`M308 34Q352 62 354 ${HT - 66}Q330 ${HT - 60} 308 ${HT - 62}Z`, `M309 60Q326 60 338 64M309 84Q334 82 349 88M309 108Q334 106 353 110`),
  buom(`M270 70Q299 90 301 ${HT - 66}Q286 ${HT - 60} 270 ${HT - 62}Z`, `M271 92Q282 90 291 94M271 112Q286 110 299 113`),
  `<path d="M306 30q14 -9 26 -2q-10 3 -26 9Z" fill="${C.bad}"/>`,
  `<path d="M234 ${HT - 60}Q300 ${HT - 44} 374 ${HT - 64}Q364 ${HT - 24} 340 ${HT - 16}H266Q242 ${HT - 26} 234 ${HT - 60}Z" fill="${C.bad}" stroke="${C.card}" stroke-width="2.2" stroke-linejoin="round"/><path d="M243 ${HT - 45}Q300 ${HT - 31} 367 ${HT - 48}" stroke="${C.card}" stroke-width="1.8" fill="none"/>`,
  `<g transform="translate(0 ${HT - 30})">${waves(W, 4, 17, C.cham, C.card, 1.7)}</g>`,
].join('');

/** Tờ lá số 12 cung đóng dấu 命: hình của Hồ sơ. */
const laSo = [
  cloud(66, HT - 10, 22, 1, C.nau, C.card, 1.8),
  `<g transform="rotate(5 306 100)"><path d="M244 26H368V${HT - 16}H244Z" fill="${C.card}"/><path d="M252 34H360V${HT - 24}H252ZM279 34V${HT - 24}M333 34V${HT - 24}M306 34V66M306 ${HT - 56}V${HT - 24}M252 66H360M252 ${HT - 56}H360M252 103H279M333 103H360" stroke="${C.ink}" stroke-width="2" fill="none"/>`,
  ...[[259, 42], [286, 42], [313, 42], [340, 42], [259, 74], [340, 74], [259, 111], [340, 111], [259, HT - 48], [286, HT - 48], [313, HT - 48], [340, HT - 48]].map(([x, y], i) => `<path d="M${x} ${y}h${12 - (i % 3) * 2}M${x} ${y + 7}h${7 + (i % 2) * 4}M${x} ${y + 14}h${11 - (i % 4) * 2}" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>`),
  `<path d="M285 82Q306 79 327 82Q329 103 327 124Q306 127 285 124Q283 103 285 82Z" fill="${C.bad}"/><text x="306" y="115" font-family="H" font-size="34" font-weight="700" text-anchor="middle" fill="${C.card}" stroke="${C.card}" stroke-width=".7">命</text></g>`,
].join('');

const seal = (han, bg) => [72, 72, 3, `<g filter="url(#stamp)" transform="translate(3 3) rotate(-5 33 33)"><path d="M4 6Q18 2 33 4T62 5Q65 20 62 34T61 61Q46 64 32 62T5 61Q2 46 4 32T4 6Z" fill="${bg}"/><path d="M9 10Q32 7 57 10Q59 33 57 57Q33 59 9 57Q7 33 9 10Z" fill="none" stroke="${C.card}" stroke-width="1.8"/><text x="33" y="47" font-family="H" font-size="40" font-weight="700" text-anchor="middle" fill="${C.card}" stroke="${C.card}" stroke-width=".8">${han}</text></g>`];

/** Thớ giấy dó, lặp liền mạch: sợi nào chạm mép thì vẽ thêm ở mép đối diện. */
function paper() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let o = '';
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 390, y = rnd() * 844, a = rnd() * 2 * Math.PI, l = 14 + rnd() * 46, b = (rnd() - 0.5) * 26;
    const line = `q${f((Math.cos(a) * l) / 2 - Math.sin(a) * b)} ${f((Math.sin(a) * l) / 2 + Math.cos(a) * b)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l)}`;
    const style = `stroke="${rnd() < 0.45 ? '#fffaf0' : '#b79f73'}" stroke-width="${f(0.4 + rnd() * 0.5)}" opacity="${(0.1 + rnd() * 0.2).toFixed(2)}"`;
    let d = '';
    for (const dx of [-390, 0, 390]) for (const dy of [-844, 0, 844]) if (x + dx > -80 && x + dx < 470 && y + dy > -80 && y + dy < 924) d += `M${f(x + dx)} ${f(y + dy)}${line}`;
    o += `<path d="${d}" fill="none" ${style}/>`;
  }
  return [390, 844, 2, o];
}

const ART = {
  'sen': plate(C.great, pond),
  'song': plate(C.bad, swell(W, H, 26, C.bad, C.deep, C.card, 2)),
  'sen-thang': plate(C.moon, pondThang, HT, mepThang, [0.52, 0.66]),
  'binh-minh': plate(C.moon, binhMinh, HT, mepThang, [0.52, 0.66]),
  'dem-trang': plate(C.ink, demTrang, HT, mepThang, [0.52, 0.66]),
  'thuyen': plate(C.cham, thuyen, HT, mepThang, [0.52, 0.66]),
  'la-so': plate(C.nau, laSo, HT, mepThang, [0.52, 0.66]),
  'dai-may': [342, 48, 3, `<g filter="url(#rough)">${cloud(58, 43, 18, 1, C.card, C.good, 1.7)}${cloud(286, 43, 18, -1, C.card, C.good, 1.7)}${cloud(171, 43, 27, 1, C.card, C.good, 1.7)}</g>`],
  'dai-song': [342, 40, 3, `<g filter="url(#rough)">${waves(342, 3, 19, C.bad, C.card, 1.6)}</g>`],
  'net-but': [342, 12, 3, `<path d="M3 7Q70 2 170 5T339 4Q270 9 178 8T3 7Z" fill="${C.ink}" filter="url(#stamp)"/>`],
  'dau-cat': seal('吉', C.bad),
  'dau-ky': seal('忌', C.bad),
  'dau-ky-muc': seal('忌', C.ink),
  'giay': paper(),
};

const browser = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => fs.existsSync(p));
if (!browser) throw new Error('Cần Edge hoặc Chrome để in hoa văn');

const font = fs.readFileSync('src/fonts/noto-serif-sc-subset.woff2').toString('base64');
const jobs = Object.entries(ART).map(([name, [w, h, k, body]]) => ({
  name, w: Math.round(w * k), h: Math.round(h * k),
  svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w * k)}" height="${Math.round(h * k)}" viewBox="0 0 ${w} ${h}"><style>@font-face{font-family:H;src:url(data:font/woff2;base64,${body.includes('<text') ? font : ''})}</style><defs>${FILTERS}</defs>${body}</svg>`,
}));
const page = `<!doctype html><meta charset="utf-8"><script type="module">
const out = {};
for (const j of ${JSON.stringify(jobs).replaceAll('</', '<\\/')}) {
  const i = new Image();
  i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(j.svg);
  await i.decode();
  await new Promise((r) => setTimeout(r, 200)); // chờ phông nhúng trong SVG
  const c = document.createElement('canvas');
  c.width = j.w; c.height = j.h;
  c.getContext('2d').drawImage(i, 0, 0);
  out[j.name] = c.toDataURL('image/webp', 0.86);
}
await fetch('/xong', { method: 'POST', body: JSON.stringify(out) });
</script>`;

// Trang in chạy trong trình duyệt ẩn, xong thì gửi ảnh về máy chủ tạm này.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hoa-van-'));
let child;
try {
  const out = await new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (req.method !== 'POST') return res.setHeader('content-type', 'text/html').end(req.url === '/' ? page : '');
      const parts = [];
      req.on('data', (d) => parts.push(d)).on('end', () => {
        res.end();
        server.close();
        resolve(JSON.parse(Buffer.concat(parts).toString()));
      });
    }).listen(0, '127.0.0.1', () => {
      child = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${dir}`, '--remote-debugging-port=0', `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' });
    });
    setTimeout(() => reject(new Error('Quá 60 giây chưa in xong')), 60_000).unref();
  });
  fs.mkdirSync('src/hoa-van', { recursive: true });
  for (const [name, url] of Object.entries(out)) {
    const data = Buffer.from(url.split(',')[1], 'base64');
    fs.writeFileSync(`src/hoa-van/${name}.webp`, data);
    console.log(`${name}.webp ${(data.length / 1024).toFixed(0)} KB`);
  }
} finally {
  child?.kill();
  await new Promise((r) => setTimeout(r, 500));
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 8, retryDelay: 250 }); } catch { /* trình duyệt còn giữ tệp tạm, Windows tự dọn sau */ }
}
process.exit(0);
