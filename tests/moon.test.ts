import { describe, expect, test } from 'vitest';
import { moon } from '../src/core/moon';

describe('mặt trăng theo ngày âm', () => {
  test('ngày 3: lưỡi liềm sáng bên phải, khớp bản vẽ', () => {
    expect(moon(3).path).toBe('M28 1 A27 27 0 0 1 28 55 A24.6 27 0 0 0 28 1 Z');
  });
  test('ngày 26: lưỡi liềm sáng bên trái, khớp bản vẽ', () => {
    expect(moon(26).path).toBe('M28 1 A27 27 0 0 0 28 55 A15.5 27 0 0 1 28 1 Z');
  });
  test('ngày 12 và 19: sáng quá nửa, cung trong lồi ra phía tối', () => {
    expect(moon(12).path).toMatch(/^M28 1 A27 27 0 0 1 28 55 A[\d.]+ 27 0 0 1 28 1 Z$/);
    expect(moon(19).path).toMatch(/^M28 1 A27 27 0 0 0 28 55 A[\d.]+ 27 0 0 0 28 1 Z$/);
  });
  test.each([[1, 'Trăng mới'], [3, 'Trăng non'], [8, 'Trăng thượng huyền'], [15, 'Trăng tròn'], [26, 'Trăng hạ huyền'], [30, 'Trăng tàn']])(
    'ngày %i là %s', (d, name) => expect(moon(d).name).toBe(name));
});
