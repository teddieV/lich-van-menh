// Tính số liệu đầu vào cho prompts/tong-hop-4-he.md từ data/profile.json.
// Chạy: npm run year:input  -> ghi data/year-input-2027.json (dữ liệu cá nhân, đã có trong .gitignore)
import fs from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/core/${name}.ts`);
const [{ batTu }, { daiVan, TANG_CAN, thapThan }, day, astro, num] = await Promise.all(
  ['battu', 'battu-year', 'day', 'astro', 'numerology'].map(load),
);
const { CAN, CHI, canChiName } = day;
const profile = JSON.parse(fs.readFileSync('data/profile.json', 'utf8'));
const { solar, time, coordinates } = profile.birth;
const dates = [];
for (let t = Date.UTC(2027, 0, 1); t <= Date.UTC(2028, 0, 25); t += 864e5) dates.push(new Date(t).toISOString().slice(0, 10));

// ---- Bát Tự
const bt = batTu(solar, time);
const tru = (p) => ({
  canChi: canChiName(p),
  can: thapThan(bt.day.can, p.can),
  tangCan: TANG_CAN[p.chi].map((c) => `${CAN[c]} (${thapThan(bt.day.can, c)})`),
});
const monthPillars = [];
for (const d of dates) {
  const b = batTu(d, '23:00');
  const name = canChiName(b.month);
  if (monthPillars.at(-1)?.canChi !== name) monthPillars.push({ from: d, year: canChiName(b.year), ...tru(b.month) });
}
const batTuInput = {
  natal: { nam: tru(bt.year), thang: tru(bt.month), ngay: { ...tru(bt.day), can: 'Nhật chủ' }, gio: tru(bt.hour) },
  nhatChu: bt.nhatChu,
  daiVan: daiVan(solar, time, profile.gender).slice(0, 5).map((v) => ({ start: v.start, ...tru(v) })),
  nam2027: tru(day.yearCanChi(2027)),
  thang2027: monthPillars,
};

// ---- Bản Đồ Sao
const natal = astro.natalChart(solar, time, coordinates);
const points = [...natal.planets, { name: 'Cung Mọc', longitude: natal.houses.ascendant }, { name: 'Thiên Đỉnh (MC)', longitude: natal.houses.mc }];
const sky = dates.map((d) => astro.natalChart(d, '12:00', null).planets);
const SLOW = [5, 6, 7, 8, 9];
const ASPECTS = { 0: 'trùng tụ', 60: 'lục hợp', 90: 'vuông', 120: 'tam hợp', 180: 'đối' };
const signed = (x) => ((x + 540) % 360) - 180;
const transits = [];
for (const s of SLOW)
  for (const p of points)
    for (const a of [0, 60, 90, 120, 180, 240, 270, 300]) {
      const orb = sky.map((x) => signed(x[s].longitude - p.longitude - a + 720));
      const exact = dates.filter((_, i) => i > 0 && Math.abs(orb[i]) < 5 && orb[i - 1] * orb[i] <= 0);
      if (!exact.length) continue;
      const near = dates.filter((_, i) => Math.abs(orb[i]) < 1);
      transits.push({ transit: sky[0][s].name, aspect: ASPECTS[a > 180 ? 360 - a : a], natal: p.name, exact, within1deg: [near[0], near.at(-1)] });
    }
const moves = (key) => SLOW.map((s) => {
  const list = [];
  sky.forEach((x, i) => { const v = key(x[s].longitude); if (list.at(-1)?.value !== v) list.push({ from: dates[i], value: v }); });
  return { planet: sky[0][s].name, list };
});
const banDoSaoInput = {
  natal: points.map((p) => `${p.name}: ${astro.formatLongitude(p.longitude)}${p.house ? `, nhà ${p.house}` : ''}`),
  cusps: natal.houses.cusps.map((c, i) => `Nhà ${i + 1}: ${astro.formatLongitude(c)}`),
  transitSigns: moves(astro.signOf),
  transitHouses: moves((l) => astro.houseOf(l, natal.houses.cusps)),
  transitAspects: transits,
};

// ---- Thần số học
const months = [...new Set(dates.map((d) => d.slice(0, 7)))];
const thanSoHocInput = {
  soChuDao: num.lifePath(solar),
  thang: months.map((m) => { const { year, month } = num.personalNumbers(solar, `${m}-01`); return { thangDuong: m, namCaNhan: year, thangCaNhan: month }; }),
};

fs.writeFileSync('data/year-input-2027.json', JSON.stringify({ batTu: batTuInput, banDoSao: banDoSaoInput, thanSoHoc: thanSoHocInput }, null, 1));
await server.close();
console.log('Đã ghi data/year-input-2027.json');
