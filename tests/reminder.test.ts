import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import loiNhac from '../data/loi-nhac.json';
import type { DayInfo } from '../src/core/day';
import { buildReminders } from '../src/core/reminder';

const days = oracle as DayInfo[];
const reminders = buildReminders(days, loiNhac);
const list = days.map((d) => reminders.get(d.date)!);
const all = [...loiNhac.cat, ...loiNhac.hung, ...loiNhac.chung];

describe('dữ liệu danh ngôn', () => {
  test('câu nào cũng có tác giả và tác phẩm, đủ ngắn để hiện trên thẻ', () => {
    for (const q of all) {
      expect(q.author, q.text).toBeTruthy();
      expect(q.work, q.text).toBeTruthy();
      expect(q.text.length, q.text).toBeLessThanOrEqual(110);
    }
  });
  test('không có câu trùng', () => expect(new Set(all.map((q) => q.text)).size).toBe(all.length));
});

describe('lời nhắc hôm nay', () => {
  test('ngày nào cũng có một câu', () => expect(reminders.size).toBe(390));
  test('không lặp câu trong 7 ngày liên tiếp', () => {
    list.forEach((r, i) => expect(list.slice(Math.max(0, i - 6), i), days[i]!.date).not.toContainEqual(r));
  });
  test('hai ngày liền không cùng tác giả', () => {
    list.slice(1).forEach((r, i) => expect(r.author, days[i + 1]!.date).not.toBe(list[i]!.author));
  });
  test('ngày tốt không dùng câu của ngày nên tránh và ngược lại', () => {
    days.forEach((d, i) => {
      if (d.kind === 'CAT') expect(loiNhac.hung).not.toContainEqual(list[i]);
      if (d.kind === 'HUNG') expect(loiNhac.cat).not.toContainEqual(list[i]);
    });
  });
  test('gọi lại ra đúng câu cũ', () => expect(buildReminders(days, loiNhac)).toEqual(reminders));
  test('câu nào cũng có ngày được dùng', () => {
    expect(new Set(list.map((r) => r.text)).size).toBe(all.length);
  });
});
