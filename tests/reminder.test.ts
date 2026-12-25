import { describe, expect, test } from 'vitest';
import oracle from '../data/days.json';
import loiNhac from '../data/loi-nhac.json';
import type { DayInfo } from '../src/core/day';
import { buildReminders } from '../src/core/reminder';

const days = oracle as DayInfo[];
const reminders = buildReminders(days, loiNhac);
const goc = (r: { text: string; note: string | null }) => r.text;

describe('lời nhắc hôm nay', () => {
  test('ngày nào cũng có một câu', () => {
    expect(reminders.size).toBe(390);
    expect([...reminders.values()].every((r) => r.text.length > 0 && r.source === 'Tục ngữ')).toBe(true);
  });
  test('không lặp câu trong 7 ngày liên tiếp', () => {
    const cau = days.map((d) => goc(reminders.get(d.date)!));
    cau.forEach((c, i) => expect(cau.slice(Math.max(0, i - 6), i), days[i]!.date).not.toContain(c));
  });
  test('ngày tốt không dùng câu của ngày nên tránh và ngược lại', () => {
    const dung = (kind: string) => days.filter((d) => d.kind === kind).map((d) => goc(reminders.get(d.date)!));
    const co = (list: string[], c: string) => list.some((x) => x.startsWith(c.slice(0, -1)));
    expect(dung('CAT').every((c) => co([...loiNhac.cat, ...loiNhac.chung], c))).toBe(true);
    expect(dung('HUNG').every((c) => co([...loiNhac.hung, ...loiNhac.chung], c))).toBe(true);
  });
  test('gọi lại ra đúng câu cũ', () => {
    expect(buildReminders(days, loiNhac)).toEqual(reminders);
  });
  test('tách phần nhắc thêm sau dấu gạch khỏi câu gốc', () => {
    const list = { source: 'Tục ngữ', cat: [], hung: [], chung: ['Đồng tiền liền khúc ruột — tiêu có tính.'] };
    expect(buildReminders(days.slice(0, 1), list).get('2027-01-01')).toEqual({
      text: 'Đồng tiền liền khúc ruột.', note: 'Tiêu có tính.', source: 'Tục ngữ',
    });
  });
});
