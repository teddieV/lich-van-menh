import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import { solarToLunar } from '../src/core/amlich';
import { dayInfo } from '../src/core/day';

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

  test('chưa có tuổi thì không xếp loại tốt hay xấu', () => {
    expect(dayInfo('2027-01-03', null)).toMatchObject({ canChi: 'Nhâm Ngọ', kind: 'THUONG', level: null });
  });
});
