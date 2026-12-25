import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import { advice } from '../src/core/advice';
import type { DayInfo } from '../src/core/day';

const days = oracle as DayInfo[];

describe('việc nên và tránh', () => {
  test('ngày nào cũng có đủ hai mục', () => {
    for (const d of days) {
      const a = advice(d);
      expect(a.nen.length, d.date).toBeGreaterThan(0);
      expect(a.tranh.length, d.date).toBeGreaterThan(0);
    }
  });
  test('ngày xung tuổi không khuyên việc lớn, kể cả khi sao tốt', () => {
    const d = days.find((x) => x.kind === 'HUNG' && x.hoangDao)!;
    expect(advice(d).nen).toEqual(['Việc thường ngày vẫn làm bình thường']);
  });
  test('ngày tốt khuyên khởi sự', () => {
    expect(advice(days.find((x) => x.kind === 'CAT')!).nen).toContain('Khởi sự việc mới, phỏng vấn, nộp hồ sơ, ký kết, đi xa');
  });
  test('ngày Tam Nương không khuyên khởi sự', () => {
    const d = days.find((x) => x.tamNuong && x.hoangDao && x.kind === 'THUONG')!;
    expect(advice(d).tranh).toContain('Khởi hành xa và khởi sự (kiêng Tam Nương)');
  });
});
