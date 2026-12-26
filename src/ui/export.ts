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
        h('li', {}, 'Vào calendar.google.com. Ở mục Lịch khác, bấm dấu cộng, chọn Tạo lịch mới và đặt tên “Ngày xung”. Loại ngày khác cũng nên có lịch riêng, sau này muốn bỏ chỉ cần xóa lịch đó.'),
        h('li', {}, h('span', {}, 'Để được nhắc trước ngày xung: mở cài đặt của lịch “Ngày xung”, tìm phần “Thông báo về sự kiện cả ngày”, thêm ', h('b', {}, '1 ngày trước, lúc 20:00'), '. Google Calendar bỏ qua giờ nhắc ghi sẵn trong file, nên thiếu bước này sẽ không có nhắc.')),
        h('li', {}, 'Trong Cài đặt, mở Nhập và xuất rồi chọn file .ics. Ở ô chọn lịch, đổi từ lịch chính sang “Ngày xung”, rồi bấm Nhập.'),
        h('li', {}, 'Trên điện thoại, mở app Google Calendar, bật lịch “Ngày xung” và cho phép app gửi thông báo.'))),
    h('section', {},
      h('h2', {}, 'Khi nhập lại file mới'),
      h('p', {}, 'Nhập vào ', h('b', {}, 'đúng lịch cũ'), ' thì không bị nhân đôi, vì mỗi ngày có một mã cố định. Nhập sang lịch khác thì Google tạo thêm một bản sao.')),
    ...ending(null, today),
  );
}
