import { describe, expect, test } from 'vitest';
import { clampDate, dayHref, monthHref, notice, parseRoute, shiftDate, shiftMonth, weekOf } from '../src/route';

describe('đường dẫn trong app', () => {
  test('mở đúng ngày, đúng tháng kèm bộ lọc, hồ sơ', () => {
    expect(parseRoute('#/ngay/2027-07-07', '2027-03-01')).toEqual({ screen: 'ngay', date: '2027-07-07' });
    expect(parseRoute('#/thang/2027-07?viec=ky-ket', '2027-03-01')).toEqual({ screen: 'thang', month: '2027-07', viec: 'ky-ket' });
    expect(parseRoute('#/ho-so', '2027-03-01')).toEqual({ screen: 'ho-so' });
    expect(parseRoute('#/nam', '2027-03-01')).toEqual({ screen: 'nam' });
    expect(parseRoute('#/tong-quan', '2027-03-01')).toEqual({ screen: 'tong-quan' });
  });
  test.each(['', '#', '#/'])('"%s" thì mở hôm nay', (hash) => {
    expect(parseRoute(hash, '2027-03-01')).toEqual({ screen: 'ngay', date: '2027-03-01' });
  });
  test.each(['#/ngay/2027-02-30', '#/ngay/2030-01-01', '#/thang/2027-13', '#/linh-tinh'])('"%s" thì về hôm nay và báo sai địa chỉ', (hash) => {
    expect(parseRoute(hash, '2027-03-01')).toEqual({ screen: 'ngay', date: '2027-03-01', lac: 'sai' });
  });
  test('hôm nay chưa tới hoặc đã qua lịch thì nói rõ, không giả làm hôm nay', () => {
    expect(parseRoute('', '2026-12-25')).toEqual({ screen: 'ngay', date: '2027-01-01', lac: 'chua-toi' });
    expect(parseRoute('', '2028-03-01')).toEqual({ screen: 'ngay', date: '2028-01-25', lac: 'da-het' });
    expect(notice('chua-toi', '2026-12-25')).toBe('Lịch bắt đầu từ 1/1/2027, còn 7 ngày nữa. Đây là ngày đầu tiên.');
    expect(notice('da-het', '2028-03-01')).toBe('Lịch đã hết từ 25/1/2028. Đây là ngày cuối cùng.');
    expect(notice('sai', '2027-03-01')).toBe('Không có trang này. Lịch chỉ gồm 1/1/2027 – 25/1/2028.');
  });
  test('màn xuất lịch nhớ bộ lọc đang chọn', () => {
    expect(parseRoute('#/xuat?loai=ky-ket', '2027-03-01')).toEqual({ screen: 'xuat', loai: 'ky-ket' });
    expect(parseRoute('#/xuat?loai=xung', '2027-03-01')).toEqual({ screen: 'xuat', loai: 'xung' });
    expect(parseRoute('#/xuat?loai=abc', '2027-03-01')).toEqual({ screen: 'xuat', loai: 'dai-cat' });
  });
  test('bộ lọc lạ thì bỏ qua', () => {
    expect(parseRoute('#/thang/2027-07?viec=abc', '2027-03-01')).toEqual({ screen: 'thang', month: '2027-07', viec: null });
  });
  test('hôm nay nằm ngoài lịch thì lấy ngày gần nhất', () => {
    expect(clampDate('2026-12-25')).toBe('2027-01-01');
    expect(clampDate('2028-05-01')).toBe('2028-01-25');
    expect(clampDate('2027-05-01')).toBe('2027-05-01');
  });
  test('lùi, tiến; hết lịch thì trả về null', () => {
    expect(shiftDate('2027-12-31', 1)).toBe('2028-01-01');
    expect(shiftDate('2027-01-01', -1)).toBeNull();
    expect(shiftDate('2028-01-25', 1)).toBeNull();
    expect(shiftMonth('2027-12', 1)).toBe('2028-01');
    expect(shiftMonth('2028-01', 1)).toBeNull();
    expect(shiftMonth('2027-01', -1)).toBeNull();
  });
  test('tuần bắt đầu từ thứ Hai', () => {
    expect(weekOf('2027-01-03')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  });
  test('tạo đường dẫn', () => {
    expect(dayHref('2027-07-07')).toBe('#/ngay/2027-07-07');
    expect(monthHref('2027-07', null)).toBe('#/thang/2027-07');
    expect(monthHref('2027-07', 'di-xa')).toBe('#/thang/2027-07?viec=di-xa');
  });
});
