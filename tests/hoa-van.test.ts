import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import type { DayInfo } from '../src/core/day';
import { hoaVan, mepGiay } from '../src/core/hoa-van';

const days = (oracle as DayInfo[]).filter((d) => d.date.startsWith('2027'));
const day = (date: string) => days.find((d) => d.date === date)!;

describe('mức mộc bản theo loại ngày', () => {
  test('cả năm chỉ 31 ngày dùng mức đậm: 19 đại cát và 12 xung nặng', () => {
    const dam = days.filter((d) => hoaVan(d).dam);
    expect(dam).toHaveLength(31);
    expect(dam.every((d) => d.daiCat || (d.kind === 'HUNG' && d.level === 'nặng'))).toBe(true);
  });
  test('mỗi loại ngày một hoa văn', () => {
    expect(hoaVan(day('2027-07-07'))).toEqual({ dam: true, hinh: 'sen', dau: 'dau-cat' });
    expect(hoaVan(day('2027-07-09'))).toEqual({ dam: true, hinh: 'song', dau: 'dau-ky-muc' });
    expect(hoaVan(day('2027-04-14'))).toEqual({ dam: false, hinh: 'dai-may', dau: null });
    expect(hoaVan(day('2027-07-21'))).toEqual({ dam: false, hinh: 'dai-song', dau: 'dau-ky' });
    expect(hoaVan(day('2027-07-08'))).toEqual({ dam: false, hinh: 'net-but', dau: null });
  });
});

describe('mép giấy xé', () => {
  test('ăn vào không quá 5px và lần nào cũng ra một hình', () => {
    const shape = mepGiay();
    expect(mepGiay()).toBe(shape);
    const px = [...shape.matchAll(/([\d.]+)px/g)].map((m) => Number(m[1]));
    expect(px.length).toBeGreaterThan(100);
    expect(Math.min(...px)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...px)).toBeLessThanOrEqual(5);
  });
});
