import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import { Solar } from 'lunar-typescript';
import { solarToLunar } from '../src/core/amlich';
import { bacNgay, dayInfo } from '../src/core/day';

const QUY_MUI = { can: 9, chi: 7 };

describe('âm lịch (múi giờ +7)', () => {
  test.each([
    ['Tết Đinh Mùi', '2027-02-06', { day: 1, month: 1, year: 2027, leap: false }],
    ['Tết Mậu Thân', '2028-01-26', { day: 1, month: 1, year: 2028, leap: false }],
    // Tháng 2 nhuận năm Quý Mão bắt đầu 22/3/2023
    ['tháng nhuận', '2023-03-22', { day: 1, month: 2, year: 2023, leap: true }],
    // Tết Việt Nam 2007 sớm hơn Trung Quốc một ngày do lệch múi giờ
    ['Tết 2007 theo giờ Việt Nam', '2007-02-17', { day: 1, month: 1, year: 2007, leap: false }],
  ])('%s', (_name, date, lunar) => {
    expect(solarToLunar(date)).toEqual(lunar);
  });
});

describe('thông tin ngày', () => {
  test('oracle có đủ 390 ngày', () => expect(oracle).toHaveLength(390));

  test.each(oracle.map((d) => [d.date, d] as const))('%s khớp bản Python', (date, expected) => {
    expect(dayInfo(date, QUY_MUI)).toEqual(expected);
  });

  test('xung và hợp thay đổi theo tuổi: tuổi Giáp Tý', () => {
    const giapTy = { can: 0, chi: 0 };
    // 3/1/2027 Nhâm Ngọ: Ngọ xung Tý
    expect(dayInfo('2027-01-03', giapTy)).toMatchObject({ kind: 'HUNG', level: 'thường' });
    // 5/1/2027 Giáp Thân, hoàng đạo: Thân tam hợp Tý
    expect(dayInfo('2027-01-05', giapTy)).toMatchObject({ kind: 'CAT', level: 'tam hợp' });
  });

  test('năm 2027: 19 đại cát, 17 tốt, 12 xung nặng, 18 xung tuổi', () => {
    const dem: Record<string, number> = {};
    for (const { date } of oracle.filter((d) => d.date.startsWith('2027'))) {
      const bac = bacNgay(dayInfo(date, QUY_MUI));
      dem[bac] = (dem[bac] ?? 0) + 1;
    }
    expect(dem).toEqual({ 'dai-cat': 19, tot: 17, 'xung-nang': 12, xung: 18, thuong: 299 });
  });

  test('tháng 7/2027 có 6 ngày đại cát', () => {
    const ngay = oracle
      .filter((d) => d.date.startsWith('2027-07') && dayInfo(d.date, QUY_MUI).daiCat)
      .map((d) => Number(d.date.slice(8)));
    expect(ngay).toEqual([2, 7, 11, 19, 23, 31]);
  });

  test('12 Trực khớp thư viện độc lập đủ 390 ngày, kể cả ngày giao tiết', () => {
    const HAN = '建除满平定执破危成收开闭';
    const TRUC = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
    for (const { date } of oracle) {
      const [y, m, d] = date.split('-').map(Number) as [number, number, number];
      expect(dayInfo(date, null).truc, date).toBe(TRUC[HAN.indexOf(Solar.fromYmd(y, m, d).getLunar().getZhiXing())]);
    }
  });

  test('chưa có tuổi thì không xếp loại tốt hay xấu', () => {
    expect(dayInfo('2027-01-03', null)).toMatchObject({ canChi: 'Nhâm Ngọ', kind: 'THUONG', level: null });
  });
});
