import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import type { DayInfo } from '../src/core/day';
import { dayReason, lunarCell, lunarDayName, lunarSpan, monthPillar } from '../src/core/format';

const day = (date: string) => (oracle as DayInfo[]).find((d) => d.date === date)!;
const MUI = { can: 9, chi: 7 };

describe('chữ trên tờ lịch', () => {
  test.each([
    ['2027-01-03', '26 tháng Mười Một'],
    ['2027-01-10', '3 tháng Chạp'],
    ['2027-02-06', '1 tháng Giêng'],
  ])('ngày âm của %s là %s', (date, name) => expect(lunarDayName(day(date).lunar)).toBe(name));

  test('tháng nhuận có ghi chữ nhuận', () => {
    expect(lunarDayName({ day: 2, month: 6, year: 2025, leap: true })).toBe('2 tháng Sáu nhuận');
  });

  test.each([
    ['2027-01-03', 'Canh Tý'],
    ['2027-01-10', 'Tân Sửu'],
    ['2027-02-06', 'Nhâm Dần'],
  ])('can chi tháng âm của %s là %s', (date, name) => expect(monthPillar(day(date).lunar)).toBe(name));

  test.each([
    ['2027-01-03', 'Ngọ lục hợp tuổi Mùi'],
    ['2027-07-07', 'Hợi tam hợp tuổi Mùi'],
    ['2027-01-10', 'Sửu xung tuổi Mùi · nặng'],
    ['2027-07-21', 'Sửu xung tuổi Mùi'],
    ['2027-07-01', null],
  ])('lý do xếp loại %s: %s', (date, text) => expect(dayReason(day(date), MUI)).toBe(text));

  test('chưa có hồ sơ thì không có lý do', () => expect(dayReason(day('2027-01-03'), null)).toBeNull());

  test.each([
    ['2027-02-06', { text: 'Tết', le: 'Tết Nguyên Đán' }],
    ['2027-07-04', { text: '1/6', le: 'mùng 1' }],
    ['2027-07-18', { text: '15', le: 'rằm' }],
    ['2027-07-07', { text: '4', le: null }],
  ])('số âm trong ô lịch tháng %s', (date, cell) => expect(lunarCell(day(date).lunar)).toEqual(cell));

  test.each([
    ['2027-07', 'tháng 5 đến tháng 6 âm'],
    ['2027-02', 'tháng 12 đến tháng 1 âm'],
  ])('khoảng tháng âm của %s: %s', (month, text) => {
    expect(lunarSpan((oracle as DayInfo[]).filter((d) => d.date.startsWith(month)))).toBe(text);
  });
});
