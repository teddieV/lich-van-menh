import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import { advice, loiDan, starInfo, starNote } from '../src/core/advice';
import type { DayInfo } from '../src/core/day';

const days = oracle as DayInfo[];
const day = (date: string) => days.find((d) => d.date === date)!;

describe('việc nên và tránh', () => {
  test('ngày nào cũng có đủ hai mục', () => {
    for (const d of days) {
      const a = advice(d);
      expect(a.nen.length, d.date).toBeGreaterThan(0);
      expect(a.tranh.length, d.date).toBeGreaterThan(0);
    }
  });
  test('ngày xung tuổi không khuyên việc lớn, kể cả khi sao tốt', () => {
    expect(advice(days.find((x) => x.kind === 'HUNG' && x.hoangDao)!)).toEqual({
      nen: ['Việc thường ngày, ôn bài, dọn dẹp, nghỉ ngơi', 'Việc đã hẹn cứ làm'],
      tranh: expect.arrayContaining(['Ký kết, khởi sự việc lớn, cho vay, chuyển nhà, cãi vã']),
    });
  });
  test('ngày đại cát chỉ khuyên đúng việc hợp Trực', () => {
    // 8/6: Trực Kiến, hợp xin việc và đi xa
    expect(advice(day('2027-06-08'))).toEqual({
      nen: ['Phỏng vấn, nộp hồ sơ', 'Đi xa'],
      tranh: ['Mở hàng, ký kết: Trực Kiến không hợp'],
    });
  });
  test('ngày hợp cả 4 việc thì không có điều kiêng', () => {
    expect(advice(day('2027-10-30')).tranh).toEqual(['Không có điều kiêng riêng']);
  });
  test('ngày tốt mà Trực không hợp việc nào thì không khuyên ký kết, đi xa', () => {
    const a = advice(day('2027-01-03')); // Trực Phá
    expect(a.nen).toEqual(['Gặp gỡ, học bài, việc đang làm dở']);
    expect(a.tranh).toEqual(['Mở hàng, xin việc, ký kết, đi xa: Trực Phá không hợp']);
  });
  test('không ngày nào khuyên một việc mà Trực không hợp', () => {
    const TU = { 'mo-hang': /khai trương/i, 'xin-viec': /phỏng vấn/i, 'ky-ket': /ký (kết|hợp đồng)/i, 'di-xa': /đi xa/i } as const;
    for (const d of days)
      for (const [viec, tu] of Object.entries(TU))
        if (!d.viecHop.includes(viec as never)) expect(advice(d).nen.join(' '), d.date).not.toMatch(tu);
  });
  test('ngày Tam Nương không khuyên khởi sự', () => {
    const d = days.find((x) => x.tamNuong && x.hoangDao && x.kind === 'THUONG')!;
    expect(advice(d).tranh).toContain('Khởi hành xa và khởi sự (kiêng Tam Nương)');
  });
});

describe('sao và phần Tránh không nói ngược nhau', () => {
  test('sao hợp giấy tờ mà Trực không hợp ký kết thì nói rõ theo bên nào', () => {
    expect(starNote(day('2027-04-14'))).toBe('Riêng ký kết thì Trực Nguy không hợp, nên theo phần Tránh.');
  });
  test('sao tốt nhưng ngày xung tuổi', () => {
    expect(starNote(day('2027-02-15'))).toBe('Sao tốt nhưng ngày xung tuổi, nên theo phần Tránh.');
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
