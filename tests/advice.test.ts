import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import { hopLine, loiDan, viecGon, starInfo, starNote } from '../src/core/advice';
import type { DayInfo } from '../src/core/day';

const days = oracle as DayInfo[];
const day = (date: string) => days.find((d) => d.date === date)!;

describe('dòng Hợp', () => {
  test('lấy từ việc hợp của ngày, không có thì ẩn', () => {
    expect(hopLine(day('2027-07-07'))).toBe('Hợp: Xin việc · Ký kết');
    expect(hopLine(day('2027-04-14'))).toBeNull();
    for (const d of days) if (d.kind === 'HUNG') expect(hopLine(d), d.date).toBeNull();
  });
});

describe('ghi chú khi sao và lịch nói khác nhau', () => {
  test('sao hợp giấy tờ mà Trực không hợp ký kết thì nói rõ theo bên nào', () => {
    expect(starNote(day('2027-04-14'))).toBe('Riêng ký kết thì Trực Nguy không hợp, nên chọn ngày khác.');
  });
  test('sao tốt nhưng ngày xung tuổi', () => {
    expect(starNote(day('2027-02-15'))).toBe('Sao tốt nhưng ngày xung tuổi, nên theo phần Kiêng.');
  });
  test('sao và Trực cùng hướng, hoặc sao hắc đạo, thì không cần ghi thêm', () => {
    expect(starNote(day('2027-07-07'))).toBeNull(); // Minh Đường, hợp xin việc
    for (const d of days) if (!d.hoangDao) expect(starNote(d), d.date).toBeNull();
  });
  test('mọi ngày sao khen một việc mà lịch không hợp việc đó đều có ghi chú', () => {
    for (const d of days) {
      const thuan = starInfo(d.star).thuan;
      if (d.hoangDao && (d.kind === 'HUNG' || (thuan && !d.viecHop.includes(thuan)))) expect(starNote(d), d.date).toBeTruthy();
    }
  });
  test('ngày kiêng thì ghi lý do là kiêng, không đổ cho Trực', () => {
    const d = days.find((x) => x.tamNuong && x.kind === 'THUONG' && x.star === 'Thanh Long')!;
    expect(starNote(d)).toBe('Riêng mở hàng thì ngày kiêng Tam Nương, nên chọn ngày khác.');
  });
});

describe('sao và lời dặn', () => {
  test('sao nào cũng có chữ Hán và một dòng ý nghĩa', () => {
    for (const star of new Set(days.map((d) => d.star))) {
      expect(starInfo(star).han, star).toMatch(/^\p{Script=Han}$/u);
      expect(starInfo(star).yNghia.length).toBeGreaterThan(10);
    }
    expect(starInfo('Tư Mệnh').han).toBe('司');
    expect(starInfo('Chu Tước').han).toBe('朱');
  });
  test('lời dặn ngày xung khớp bản vẽ tháng 7', () => {
    expect(loiDan(day('2027-07-09'))).toBe('Hoãn ký kết, quyết định lớn. Nói ít, tránh tranh cãi.');
    expect(loiDan(day('2027-07-21'))).toBe('Không cho vay, không chuyển nhà.');
  });
});

test('việc hợp viết gọn cho danh sách của lịch tháng', () => {
  expect(viecGon(['xin-viec', 'ky-ket'])).toBe('Xin việc, ký kết');
  expect(viecGon(['mo-hang', 'xin-viec', 'ky-ket', 'di-xa'])).toBe('Cả bốn việc');
});
