import { describe, expect, test } from 'vitest';
import swiss from './fixtures/swiss.json';
import { formatLongitude, moonTransit, natalChart, signOf } from '../src/core/astro';

const lech = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const PHUT_CUNG = 1 / 60;

describe('khớp Swiss Ephemeris trong 1 phút cung', () => {
  test.each(swiss.charts.map((c) => [`${c.date} ${c.time}`, c] as const))('%s', (_name, c) => {
    const chart = natalChart(c.date, c.time, { lat: c.lat, lon: c.lon });
    chart.planets.forEach((p, i) => expect(lech(p.longitude, c.planets[i]!), p.name).toBeLessThan(PHUT_CUNG));
    expect(chart.planets).toHaveLength(10);
    expect(lech(chart.houses!.ascendant, c.asc)).toBeLessThan(PHUT_CUNG);
    expect(lech(chart.houses!.mc, c.mc)).toBeLessThan(PHUT_CUNG);
    chart.houses!.cusps.forEach((x, i) => expect(lech(x, c.cusps[i]!), `nhà ${i + 1}`).toBeLessThan(PHUT_CUNG));
  });
});

test('hành tinh nằm giữa đỉnh nhà của nó và đỉnh nhà kế tiếp', () => {
  const chart = natalChart('1990-07-15', '08:20', { lat: 21.0285, lon: 105.8542 });
  for (const p of chart.planets) {
    const start = chart.houses!.cusps[p.house! - 1]!;
    const end = chart.houses!.cusps[p.house! % 12]!;
    expect((p.longitude - start + 360) % 360).toBeLessThan((end - start + 360) % 360);
  }
});

test('thiếu nơi sinh thì không có cung Mọc và nhà', () => {
  const chart = natalChart('1990-07-15', '08:20', null);
  expect(chart.houses).toBeNull();
  expect(chart.planets.every((p) => p.house === null)).toBe(true);
});

test.each([
  [0, 'Bạch Dương 0°00′'],
  [29.9999, 'Bạch Dương 29°59′'],
  [192.5, 'Thiên Bình 12°30′'],
  [359.99, 'Song Ngư 29°59′'],
])('hiện %d° thành %s', (lon, text) => {
  expect(formatLongitude(lon)).toBe(text);
});

describe('Mặt Trăng theo ngày', () => {
  const moon = swiss.moonAtMidnight2027;
  const dates = moon.slice(0, -1).map((_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

  test('cung lúc 0h và cung chuyển sang khớp Swiss Ephemeris đủ 390 ngày', () => {
    const ours = dates.map((d) => { const t = moonTransit(d); return [d, t.sign, t.change?.sign ?? t.sign]; });
    expect(ours).toEqual(dates.map((d, i) => [d, signOf(moon[i]!), signOf(moon[i + 1]!)]));
  });

  test('giờ chuyển cung đúng đến từng phút', () => {
    const d = dates.find((x) => moonTransit(x).change)!;
    const { sign, change } = moonTransit(d);
    const moonAt = (time: string) => signOf(natalChart(d, time, null).planets[1]!.longitude);
    const [h, m] = change!.time.split(':').map(Number) as [number, number];
    const truoc = h * 60 + m - 1;
    expect(moonAt(`${String(Math.floor(truoc / 60)).padStart(2, '0')}:${String(truoc % 60).padStart(2, '0')}`)).toBe(sign);
    expect(moonAt(change!.time)).toBe(change!.sign);
  });
});
