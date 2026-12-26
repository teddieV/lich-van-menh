import { describe, expect, test } from 'vitest';
import { buildCalendar } from '../src/calendar';
import { countBac, dots, laChungChung, matchDays, mocTheoGioSinh, yearLine } from '../src/core/overview';
import type { SystemClaims } from '../src/core/year-report';

const MUI = { can: 9, chi: 7 };
const cal = buildCalendar(MUI);
const days = (prefix: string) => cal.days.filter((d) => d.date.startsWith(prefix));
const ngay = (list: { date: string }[]) => list.map((d) => Number(d.date.slice(8)));

describe('đếm ngày trong năm', () => {
  test('2027 có 19 đại cát, 17 tốt, 30 xung', () => expect(countBac(days('2027'))).toEqual({ daiCat: 19, tot: 17, xung: 30 }));
  test('tháng 7 có 6 đại cát, 2 xung', () => expect(countBac(days('2027-07'))).toEqual({ daiCat: 6, tot: 0, xung: 2 }));
});

describe('dòng phụ của lịch năm', () => {
  test('tuổi Mùi: ghi trùng tuổi và cung tiểu hạn trong hồ sơ', () => {
    expect(yearLine(cal.days, MUI, 'Sửu')).toBe('Đinh Mùi từ 6/2 · trùng tuổi, tiểu hạn ở Sửu');
  });
  test('tuổi khác, hồ sơ không có tiểu hạn', () => expect(yearLine(cal.days, { can: 0, chi: 0 }, null)).toBe('Đinh Mùi từ 6/2'));
  test('chưa có hồ sơ', () => expect(yearLine(cal.days, null, null)).toBe('Đinh Mùi từ 6/2'));
});

describe('danh sách theo bộ lọc', () => {
  test('ký kết tháng 7: đại cát đứng trước, ngày thường đứng sau', () => {
    const r = matchDays(days('2027-07'), 'ky-ket');
    expect(ngay(r.daiCat)).toEqual([7, 11, 19, 23, 31]);
    expect(ngay(r.thuong)).toEqual([13]);
  });
  test('không lọc thì chỉ có đại cát', () => {
    const r = matchDays(days('2027-07'), null);
    expect(ngay(r.daiCat)).toEqual([2, 7, 11, 19, 23, 31]);
    expect(r.thuong).toEqual([]);
  });
});

test.each([
  [3.5, [1, 1, 1, 0.5, 0]],
  [3.3, [1, 1, 1, 0.5, 0]],
  [2, [1, 1, 0, 0, 0]],
  [5, [1, 1, 1, 1, 1]],
])('độ cụ thể %d thành 5 chấm', (score, expected) => expect(dots(score)).toEqual(expected));

test.each([[1.5, true], [2, true], [2.5, false], [4, false]])('hội tụ có độ cụ thể %d: chung chung = %s', (do_cu_the, expected) =>
  expect(laChungChung({ do_cu_the })).toBe(expected));

test('chỉ các nhận định đánh dấu theo giờ sinh mới cần chú thích mốc lệch', () => {
  const claim = (id: string, theoGioSinh?: boolean) => ({ id, theoGioSinh }) as SystemClaims['claims'][number];
  const systems = [{ system: 'Bản Đồ Sao', claims: [claim('BDS-1', true), claim('BDS-2'), claim('BDS-3', true)] }, { system: 'Bát Tự', claims: [claim('BT-1')] }];
  expect(mocTheoGioSinh(systems, ['BT-1', 'BDS-3', 'BDS-2', 'BDS-1'])).toEqual(['BDS-3', 'BDS-1']);
  expect(mocTheoGioSinh(systems, ['BT-1', 'BDS-2'])).toEqual([]);
});
