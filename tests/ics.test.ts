import { describe, expect, test } from 'vitest';
import type { DayInfo } from '../src/core/day';
import { buildIcs } from '../src/core/ics';
import oracle from '../data/days.json';

const ics = buildIcs(oracle as DayInfo[], 'Quý Mùi', new Date('2026-12-25T00:00:00Z'));
const events = ics.replace(/\r\n /g, '').split('BEGIN:VEVENT').slice(1);

describe('xuất .ics', () => {
  test('chỉ có ngày tốt và ngày nên tránh', () => {
    expect(events.filter((e) => e.includes('🟢'))).toHaveLength(38);
    expect(events.filter((e) => e.includes('🔴'))).toHaveLength(32);
    expect(events).toHaveLength(70);
  });
  test('giữ UID của file .ics cũ để nhập lại không bị trùng', () => {
    expect(events[0]).toContain('UID:20270103-CAT@ngaytotxau\r\n');
  });
  test('sự kiện cả ngày, kết thúc vào hôm sau kể cả qua tháng', () => {
    for (const x of events) {
      const [a, b] = [...x.matchAll(/DT(?:START|END);VALUE=DATE:(\d{4})(\d\d)(\d\d)/g)].map((m) => Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!)) as [number, number];
      expect(b - a).toBe(864e5);
    }
  });
  test('chỉ ngày nên tránh có nhắc trước', () => {
    expect(events.every((e) => e.includes('BEGIN:VALARM') === e.includes('🔴'))).toBe(true);
  });
  test('mỗi dòng tối đa 75 byte và không cắt đôi ký tự', () => {
    const lines = ics.split('\r\n');
    expect(lines.every((l) => new TextEncoder().encode(l).length <= 75)).toBe(true);
    expect(ics).not.toMatch(/[^\r]\n/);
    expect(events[0]).toContain('Tính theo lịch can chi truyền thống\\, chỉ để tham khảo.');
    expect(lines.every((l) => l.isWellFormed())).toBe(true);
  });
});
