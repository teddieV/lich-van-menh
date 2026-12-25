import { describe, expect, test } from 'vitest';
import { buildCalendar } from '../src/calendar';
import { buildIcs, pickDays, type ExportKind } from '../src/core/ics';

const cal = buildCalendar({ can: 9, chi: 7 });
const now = new Date('2026-12-25T00:00:00Z');
const make = (kind: ExportKind) => buildIcs(pickDays(cal.days, kind), cal, now);
const events = (ics: string) => ics.replace(/\r\n /g, '').split('BEGIN:VEVENT').slice(1);
const event = (kind: ExportKind, date: string) => events(make(kind)).find((e) => e.includes(`UID:${date}-`))!;

describe('chọn ngày để xuất', () => {
  test('đại cát, xung và từng việc', () => {
    expect(pickDays(cal.days, 'dai-cat')).toHaveLength(21);
    expect(pickDays(cal.days, 'xung')).toHaveLength(32);
    const kyKet = pickDays(cal.days, 'ky-ket');
    expect(kyKet.every((d) => d.viecHop.includes('ky-ket'))).toBe(true);
    expect(kyKet.map((d) => d.date)).toEqual(expect.arrayContaining(['2027-07-11', '2027-07-13']));
  });
});

describe('mã sự kiện cố định', () => {
  test('theo ngày và loại ngày', () => {
    expect(event('dai-cat', '2027-07-11')).toContain('UID:2027-07-11-daicat@lich-van-menh\r\n');
    expect(event('xung', '2027-07-09')).toContain('UID:2027-07-09-xung@lich-van-menh\r\n');
    expect(event('ky-ket', '2027-07-13')).toContain('UID:2027-07-13-hopviec@lich-van-menh\r\n');
  });
  test('cùng một ngày xuất từ hai bộ lọc thì sự kiện giống hệt nhau', () => {
    expect(event('ky-ket', '2027-07-11')).toBe(event('dai-cat', '2027-07-11'));
  });
  test('không có mã trùng trong một file', () => {
    for (const kind of ['dai-cat', 'xung', 'mo-hang', 'xin-viec', 'ky-ket', 'di-xa'] as const) {
      const uids = make(kind).match(/UID:.*/g)!;
      expect(new Set(uids).size, kind).toBe(uids.length);
    }
  });
});

describe('nội dung sự kiện', () => {
  test('đủ âm lịch, sao, Trực, việc, giờ, hướng, lời nhắc', () => {
    const e = event('dai-cat', '2027-07-11').replaceAll('\\,', ',');
    const nhac = cal.reminders.get('2027-07-11')!;
    for (const text of ['Âm lịch 8/6', 'Kim Đường (hoàng đạo)', 'Trực Thành', 'Hợp: Mở hàng · Xin việc · Ký kết · Đi xa', 'Giờ hoàng đạo: ', 'Hỷ Thần Tây Nam, Tài Thần Tây Nam', nhac.author, 'chỉ để tham khảo'])
      expect(e).toContain(text);
  });
  test('ghi Kiêng hôm nay kèm lý do và nguồn, không còn Nên/Tránh viết sẵn', () => {
    const e = event('xung', '2027-07-09').replaceAll('\\,', ',');
    expect(e).toMatch(/Kiêng hôm nay:\\n1\. \p{Lu}[^(]+\. \(Ngày Sửu xung với tuổi của bạn, can ngày cũng khắc\. Lịch\)/u);
    const tamNuong = cal.days.find((d) => d.kind === 'HUNG' && d.tamNuong)!;
    expect(event('xung', tamNuong.date)).toContain('Kiêng chung (không theo lá số): ');
    // Thiếu lá số thì để trống chứ không nói là không có điều kiêng.
    expect(event('dai-cat', '2027-07-11')).not.toMatch(/Kiêng hôm nay|không có điều kiêng/);
    expect(make('xung') + make('dai-cat')).not.toMatch(/Nên: |Tránh: /);
  });
  test('sự kiện cả ngày, kết thúc vào hôm sau kể cả qua tháng', () => {
    for (const x of [...events(make('dai-cat')), ...events(make('xung'))]) {
      const [a, b] = [...x.matchAll(/DT(?:START|END);VALUE=DATE:(\d{4})(\d\d)(\d\d)/g)].map((m) => Date.UTC(+m[1]!, +m[2]! - 1, +m[3]!)) as [number, number];
      expect(b - a).toBe(864e5);
    }
  });
  test('ngày xung nhắc lúc 20:00 tối hôm trước, ngày khác không nhắc', () => {
    expect(events(make('xung')).every((e) => e.includes('TRIGGER:-PT4H'))).toBe(true);
    expect(events(make('dai-cat')).some((e) => e.includes('VALARM'))).toBe(false);
  });
  test('chưa có hồ sơ vẫn xuất được theo việc', () => {
    const chung = buildCalendar(null);
    const ics = buildIcs(pickDays(chung.days, 'di-xa'), chung, now);
    expect(ics).not.toMatch(/null|undefined/);
  });
  test('mỗi dòng tối đa 75 byte và không cắt đôi ký tự', () => {
    const ics = make('xung');
    const lines = ics.split('\r\n');
    expect(lines.every((l) => new TextEncoder().encode(l).length <= 75 && l.isWellFormed())).toBe(true);
    expect(ics).not.toMatch(/[^\r]\n/);
  });
});
