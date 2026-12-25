import { describe, expect, test } from 'vitest';
import { lifePath, personalNumbers } from '../src/core/numerology';

describe('số chủ đạo', () => {
  test.each([
    ['1990-07-15', 5], // 32 → 5
    ['1999-09-02', 3], // 39 → 12 → 3
    ['2000-01-08', 11], // 11, giữ nguyên
    ['1990-01-09', 11], // 29 → 11, giữ nguyên
    ['1990-01-02', 22],
    ['1990-09-05', 33],
  ])('%s → %i', (birth, expected) => {
    expect(lifePath(birth)).toBe(expected);
  });
});

describe('năm, tháng, ngày cá nhân', () => {
  test.each([
    // sinh 15/7: năm 2027 = 7+6+2 → 6; tháng 11 = 6+11 → 8; ngày 29 = 8+29 → 1
    ['1990-07-15', '2027-11-29', { year: 6, month: 8, day: 1 }],
    // đổi năm cá nhân vào 1/1 dương lịch
    ['1990-07-15', '2027-12-31', { year: 6, month: 9, day: 4 }],
    ['1990-07-15', '2028-01-01', { year: 7, month: 8, day: 9 }],
    // tổng 11 vẫn rút về 2, không giữ số bậc thầy
    ['1990-01-08', '2027-01-01', { year: 2, month: 3, day: 4 }],
  ])('sinh %s, xem ngày %s', (birth, date, expected) => {
    expect(personalNumbers(birth, date)).toEqual(expected);
  });
});
