// Gộp hồ sơ, lá số Tử Vi và Tổng quan 2027 thành một file để nạp vào app. Dữ liệu cá nhân, đã có trong .gitignore.
// Chạy: npm run profile:pack
import fs from 'node:fs';
import { parseLaSo } from '../src/core/la-so.ts';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const { name, birth } = read('data/profile.json');
const { solar, time, place, coordinates } = birth;
fs.writeFileSync('data/ho-so-app.json', JSON.stringify({
  app: 'lich-van-menh', version: 1, profile: { name, birth: { solar, time, place, coordinates } },
  laSo: parseLaSo(fs.readFileSync('data/tu-vi-chart.md', 'utf8')), yearReport: read('data/year-2027.json'),
}));
console.log('Đã ghi data/ho-so-app.json');
