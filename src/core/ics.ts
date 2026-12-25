import type { DayInfo } from './day';

const escapeText = (s: string) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n');

/** Gập dòng quá 75 byte theo RFC 5545, không cắt giữa một ký tự. */
function fold(line: string): string {
  const encoder = new TextEncoder();
  let out = '';
  let bytes = 0;
  for (const ch of line) {
    const size = encoder.encode(ch).length;
    if (bytes + size > 75) {
      out += '\r\n ';
      bytes = 1;
    }
    out += ch;
    bytes += size;
  }
  return out;
}

const compact = (iso: string) => iso.replaceAll('-', '');
const nextDay = (iso: string) => new Date(Date.parse(`${iso}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);

function describe(d: DayInfo, tuoi: string): string {
  const sao = `${d.hoangDao ? 'hoàng đạo' : 'hắc đạo'} (${d.star})`;
  const chi = d.canChi.split(' ')[1];
  const body =
    d.kind === 'CAT'
      ? `Ngày ${sao}, chi ${chi} ${d.level} với tuổi ${tuoi}, không phạm Tam Nương, Nguyệt Kỵ.\nTheo sách: hợp khởi sự việc mới, phỏng vấn, nộp hồ sơ, ký kết, đi xa.`
      : `Ngày ${chi} xung${d.level === 'nặng' ? ' nặng (thiên khắc địa xung)' : ''} với tuổi ${tuoi}, ngày ${sao}.\nTheo sách: tránh khởi sự việc lớn, ký kết, cãi vã. Việc thường ngày vẫn làm bình thường.`;
  return `Âm lịch ${d.lunar.day}/${d.lunar.month}. ${body}\nGiờ hoàng đạo: ${d.gioHoangDao.join(', ')}.\nTính theo lịch can chi truyền thống, chỉ để tham khảo.`;
}

/** File .ics gồm ngày tốt và ngày nên tránh. UID cố định theo ngày để nhập lại thì cập nhật chứ không nhân đôi. */
export function buildIcs(days: DayInfo[], tuoi: string, now: Date): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lich Van Menh//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:Ngày tốt xấu, tuổi ${tuoi}`, 'X-WR-TIMEZONE:Asia/Ho_Chi_Minh',
  ];
  for (const d of days) {
    if (d.kind === 'THUONG') continue;
    const title =
      d.kind === 'CAT' ? `🟢 Ngày tốt – ${d.canChi}` : `🔴 Ngày nên tránh – ${d.canChi}${d.level === 'nặng' ? ' (nặng)' : ''}`;
    lines.push(
      'BEGIN:VEVENT', `UID:${compact(d.date)}-${d.kind}@ngaytotxau`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(d.date)}`, `DTEND;VALUE=DATE:${compact(nextDay(d.date))}`,
      `SUMMARY:${escapeText(title)}`, `DESCRIPTION:${escapeText(describe(d, tuoi))}`, 'TRANSP:TRANSPARENT',
    );
    if (d.kind === 'HUNG')
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText(`Mai là ${title}`)}`, 'TRIGGER:-PT4H', 'END:VALARM');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
