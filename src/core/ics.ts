import type { Calendar } from '../calendar';
import { hopLine, viecList } from './advice';
import { canChiName, type DayInfo, type Viec } from './day';
import { ranhGioi } from './kieng';

/** Bộ lọc khi xuất: ngày đại cát, ngày xung, hoặc ngày hợp một việc. */
export type ExportKind = 'dai-cat' | 'xung' | Viec;

export function pickDays(days: DayInfo[], kind: ExportKind): DayInfo[] {
  if (kind === 'dai-cat') return days.filter((d) => d.daiCat);
  if (kind === 'xung') return days.filter((d) => d.kind === 'HUNG');
  return days.filter((d) => d.viecHop.includes(kind));
}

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

/** Loại ngày trong UID: phụ thuộc ngày, không phụ thuộc bộ lọc, nên xuất từ bộ lọc nào cũng ra cùng một mã. */
const loai = (d: DayInfo) => (d.kind === 'HUNG' ? 'xung' : d.daiCat ? 'daicat' : 'hopviec');

function title(d: DayInfo): string {
  if (d.kind === 'HUNG') return `🔴 ${d.level === 'nặng' ? 'Xung nặng' : 'Xung tuổi'} – ${d.canChi}`;
  return `${d.daiCat ? '🟢 Đại cát' : '🟡 Hợp việc'} – ${viecList(d.viecHop).toLowerCase()}`;
}

function describe(d: DayInfo, cal: Calendar): string {
  const tuoi = cal.tuoi && canChiName(cal.tuoi);
  const nhac = cal.reminders.get(d.date)!;
  const { chinh, nhe, chung } = cal.kieng.get(d.date)!;
  const kieng = chinh.map((k, i) => `${i + 1}. ${k.cau} (${k.nguon.map((n) => `${n.lyDo}. ${n.nhan}`).join('; ')})`);
  const hop = hopLine(d);
  // Thiếu lá số hoặc giờ sinh thì không dám nói là không có điều kiêng.
  const du = tuoi && !cal.thieu.laSo && !cal.thieu.gioSinh;
  return [
    `Âm lịch ${d.lunar.day}/${d.lunar.month}, ngày ${d.canChi}.${tuoi && d.level ? ` Tuổi ${tuoi}: ${d.kind === 'HUNG' ? `xung${d.level === 'nặng' ? ' nặng' : ''}` : d.level}.` : ''}`,
    `Sao ${d.star} (${d.hoangDao ? 'hoàng đạo' : 'hắc đạo'}), Trực ${d.truc}.`,
    ...(kieng.length ? ['Kiêng hôm nay:', ...kieng] : du ? ['Hôm nay không có điều kiêng lớn.'] : []),
    ...nhe.map((k) => `Lưu ý nhẹ (${k.nguon[0]!.nhan}): ${k.cau}`),
    ...(chung ? [chung] : []),
    ...(hop ? [[hop + '.', ...ranhGioi(d, cal.kieng.get(d.date)!)].join(' ')] : []),
    `Giờ hoàng đạo: ${d.gioHoangDao.join(', ')}.`,
    `Hướng: Hỷ Thần ${d.huong.hyThan}, Tài Thần ${d.huong.taiThan}.`,
    `“${nhac.text}” ${nhac.author}, ${nhac.work}.`,
    'Tính theo lịch can chi truyền thống, chỉ để tham khảo.',
  ].join('\n');
}

/** File .ics cho các ngày đã chọn. UID cố định nên nhập lại vào cùng một lịch thì không nhân đôi. */
export function buildIcs(days: DayInfo[], cal: Calendar, now: Date): string {
  const stamp = now.toISOString().replace(/[-:]|\.\d+/g, '');
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lich Van Menh//VI', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:Lịch Vận Mệnh 2027', 'X-WR-TIMEZONE:Asia/Ho_Chi_Minh',
  ];
  for (const d of days) {
    lines.push(
      'BEGIN:VEVENT', `UID:${d.date}-${loai(d)}@lich-van-menh`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(d.date)}`, `DTEND;VALUE=DATE:${compact(nextDay(d.date))}`,
      `SUMMARY:${escapeText(title(d))}`, `DESCRIPTION:${escapeText(describe(d, cal))}`, 'TRANSP:TRANSPARENT',
    );
    // Sự kiện cả ngày bắt đầu lúc 0h: lùi 4 tiếng là 20:00 tối hôm trước.
    // Google Calendar bỏ qua VALARM khi nhập (màn Xuất lịch chỉ cách đặt nhắc); giữ lại cho các app lịch khác.
    if (d.kind === 'HUNG')
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeText('Mai là ngày xung: giữ mồm giữ miệng, hoãn việc lớn')}`, 'TRIGGER:-PT4H', 'END:VALARM');
    lines.push('END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  return lines.map(fold).join('\r\n') + '\r\n';
}
