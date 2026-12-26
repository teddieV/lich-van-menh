import type { Calendar } from '../calendar';
import { VIEC_ALL, VIEC_NAME } from '../core/advice';
import { buildIcs, pickDays, type ExportKind } from '../core/ics';
import { exportHref } from '../route';
import { ending, h } from './dom';

/** Loại ngày, tên, và màu ô giống lịch tháng. */
const KINDS: [ExportKind, string, string][] = [
  ['dai-cat', 'Ngày đại cát', 'dai-cat'],
  ['xung', 'Ngày xung', 'xung-nang'],
  ...VIEC_ALL.map((v): [ExportKind, string, string] => [v, `Ngày hợp ${VIEC_NAME[v].toLowerCase()}`, 'match']),
];

function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
  h('a', { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function exportScreen(kind: ExportKind, cal: Calendar, today: string): HTMLElement {
  const days = pickDays(cal.days, kind);
  const status = h('p', { class: 'small', role: 'status' });
  const save = () => {
    const name = `lich-van-menh-${kind}.ics`;
    download(name, buildIcs(days, cal, new Date()));
    status.textContent = `Đã tạo ${name}, gồm ${days.length} ngày.`;
  };
  return h(
    'main',
    { class: 'export' },
    h('header', { class: 'plate-thang plate-thuyen' }, h('h1', {}, 'Xuất lịch'), h('p', {}, 'Từ 1/1/2027', h('br'), 'đến 25/1/2028')),
    !cal.tuoi && h('p', { class: 'warn' }, 'Cần hồ sơ mới biết ngày đại cát và ngày xung. ', h('a', { href: '#/ho-so' }, 'Nạp hồ sơ')),
    h('fieldset', { class: 'choices' },
      h('legend', {}, 'Chọn loại ngày'),
      ...KINDS.map(([k, label, mau]) => {
        const n = pickDays(cal.days, k).length;
        return h('label', { class: `choice ${mau}` },
          h('b', { 'aria-hidden': 'true' }, String(n)),
          h('span', {}, label, h('span', { class: 'an' }, `, ${n} ngày`)),
          h('input', { type: 'radio', name: 'loai', 'data-key': `xuat-${k}`, checked: k === kind, disabled: n === 0, onchange: () => location.replace(exportHref(k)) }));
      })),
    h('div', {}, h('button', { type: 'button', class: 'primary', disabled: days.length === 0, onclick: save }, 'Tải file .ics'), status),
    h('section', {},
      h('h2', {}, 'Nhập vào Google Calendar'),
      h('p', {}, 'App Lịch có sẵn trên máy Oppo không mở được file .ics. Hãy làm trên máy tính, rồi xem trên điện thoại bằng app Google Calendar.'),
      h('ol', { class: 'steps' },
        h('li', {}, 'Mở app này trên máy tính và tải file, hoặc gửi file từ điện thoại sang.'),
        h('li', {}, 'Vào calendar.google.com. Ở mục Lịch khác, bấm dấu cộng, chọn Tạo lịch mới và đặt tên, ví dụ “Ngày xung”. Để riêng từng loại thì sau này muốn xóa chỉ cần xóa lịch đó.'),
        h('li', {}, 'Bấm bánh răng, chọn Cài đặt, rồi Nhập và xuất. Chọn file .ics, chọn đúng lịch vừa tạo, bấm Nhập.'),
        h('li', {}, 'Với ngày xung: mở cài đặt của lịch đó, ở phần thông báo sự kiện cả ngày, thêm thông báo 1 ngày trước lúc 20:00. Google có thể bỏ qua giờ nhắc ghi sẵn trong file.'),
        h('li', {}, 'Trên điện thoại, mở app Google Calendar và bật lịch vừa tạo.'))),
    ...ending(null, today),
  );
}
