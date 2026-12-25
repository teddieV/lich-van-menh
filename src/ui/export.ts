import type { Calendar } from '../calendar';
import { VIEC_ALL, VIEC_NAME } from '../core/advice';
import { canChiName } from '../core/day';
import { buildIcs, pickDays, type ExportKind } from '../core/ics';
import { exportHref } from '../route';
import { footNav, h, NOTE } from './dom';

const KINDS: [ExportKind, string][] = [
  ['dai-cat', 'Ngày đại cát'],
  ['xung', 'Ngày xung'],
  ...VIEC_ALL.map((v): [ExportKind, string] => [v, `Ngày hợp ${VIEC_NAME[v].toLowerCase()}`]),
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
    download(name, buildIcs(days, cal.tuoi && canChiName(cal.tuoi), cal.reminders, new Date()));
    status.textContent = `Đã tạo ${name}, gồm ${days.length} ngày.`;
  };
  return h(
    'main',
    { class: 'export' },
    h('header', {}, h('h1', {}, 'Xuất lịch'), h('p', { class: 'small' }, 'Tạo file .ics để nhập vào Google Calendar. Gồm các ngày từ 1/1/2027 đến 25/1/2028.')),
    !cal.tuoi && h('p', { class: 'warn' }, 'Cần hồ sơ mới biết ngày đại cát và ngày xung. ', h('a', { href: '#/ho-so' }, 'Nạp hồ sơ')),
    h('fieldset', { class: 'choices', 'aria-label': 'Chọn loại ngày' },
      ...KINDS.map(([k, label]) => {
        const n = pickDays(cal.days, k).length;
        return h('label', { class: 'choice' },
          h('input', { type: 'radio', name: 'loai', 'data-key': `xuat-${k}`, checked: k === kind, disabled: n === 0, onchange: () => location.replace(exportHref(k)) }),
          h('span', {}, label), h('span', {}, `${n} ngày`));
      })),
    h('button', { type: 'button', class: 'primary', disabled: days.length === 0, onclick: save }, 'Tải file .ics'),
    status,
    h('section', {},
      h('h2', { class: 'section-title' }, 'Nhập vào Google Calendar'),
      h('p', { class: 'small' }, 'App Lịch có sẵn trên máy Oppo không mở được file .ics. Hãy làm trên máy tính, rồi xem trên điện thoại bằng app Google Calendar.'),
      h('ol', { class: 'steps' },
        h('li', {}, 'Mở app này trên máy tính và tải file, hoặc gửi file từ điện thoại sang.'),
        h('li', {}, 'Vào calendar.google.com. Ở mục Lịch khác, bấm dấu cộng, chọn Tạo lịch mới và đặt tên, ví dụ “Ngày xung”. Để riêng từng loại thì sau này muốn xóa chỉ cần xóa lịch đó.'),
        h('li', {}, 'Bấm bánh răng, chọn Cài đặt, rồi Nhập và xuất. Chọn file .ics, chọn đúng lịch vừa tạo, bấm Nhập.'),
        h('li', {}, 'Với ngày xung: mở cài đặt của lịch đó, ở phần thông báo sự kiện cả ngày, thêm thông báo 1 ngày trước lúc 20:00. Google có thể bỏ qua giờ nhắc ghi sẵn trong file.'),
        h('li', {}, 'Trên điện thoại, mở app Google Calendar và bật lịch vừa tạo.'))),
    footNav('xuat', today),
    h('footer', {}, h('p', { class: 'note' }, NOTE)),
  );
}
