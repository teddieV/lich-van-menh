import type { Calendar } from '../calendar';
import { bacNgay, canChiName } from '../core/day';
import { dayOf } from '../core/format';
import { coKiengChinh } from '../core/kieng';
import { countBac, yearLine } from '../core/overview';
import { exportHref, monthHref } from '../route';
import { ending, h } from './dom';

const YEAR = '2027';

function miniMonth(month: string, cal: Calendar): HTMLElement {
  const days = cal.days.filter((d) => d.date.startsWith(month));
  const blanks = (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 6) % 7;
  const n = countBac(days);
  const name = `Tháng ${Number(month.slice(5))}`;
  const label = [name, n.daiCat && `${n.daiCat} ngày đại cát`, n.tot && `${n.tot} ngày lành`, n.xung && `${n.xung} ngày xung`].filter(Boolean).join(', ');
  return h('a', { class: 'mini', href: monthHref(month, null), 'aria-label': label },
    h('span', { class: 'mini-head' }, h('b', {}, name), n.daiCat > 0 && h('span', {}, `${n.daiCat} đại cát`)),
    h('span', { class: 'mini-grid' },
      ...Array.from({ length: blanks }, () => h('span', {})),
      ...days.map((d) => h('span', { class: `${bacNgay(d)}${coKiengChinh(cal.kieng.get(d.date)!) ? ' co-kieng' : ''}` }, String(dayOf(d.date))))));
}

export function yearScreen(cal: Calendar, tieuHan: string | null, today: string): HTMLElement {
  const n = countBac(cal.days.filter((d) => d.date.startsWith(YEAR)));
  const count = (cls: string, value: number, label: string) => h('div', {}, h('dt', {}, label), h('dd', { class: cls }, String(value)));
  const legend = [['dai-cat', 'Đại cát'], ['tot', 'Lành'], ['xung-nang', 'Xung nặng'], ['xung', 'Xung tuổi']] as const;
  return h(
    'main',
    { class: 'year' },
    h('header', { class: 'plate-thang plate-nam' },
      h('h1', {}, `Năm ${YEAR}`),
      h('p', {}, cal.tuoi ? `Lịch riêng tuổi ${canChiName(cal.tuoi)}` : 'Lịch chung'),
      h('p', { class: 'year-line' }, yearLine(cal.days, cal.tuoi, tieuHan))),
    cal.tuoi
      ? h('dl', { class: 'counts' }, count('dai-cat', n.daiCat, 'ngày đại cát'), count('tot', n.tot, 'ngày lành'), count('xung', n.xung, 'ngày xung'))
      : h('p', { class: 'warn' }, 'Chưa có hồ sơ nên lịch chưa tô được ngày đại cát, ngày xung. ', h('a', { href: '#/ho-so' }, 'Nạp hồ sơ')),
    h('p', { class: 'legend' }, ...legend.map(([bac, name]) => h('span', {}, h('i', { class: `swatch ${bac}` }), name)),
      cal.tuoi && h('span', {}, h('i', { class: 'dot-kieng' }), 'Có điều kiêng chính')),
    cal.tuoi && h('p', { class: 'small legend-note' }, 'Ngày lành: hợp tuổi, không hợp việc lớn nào.'),
    h('div', { class: 'months' }, ...Array.from({ length: 12 }, (_, i) => miniMonth(`${YEAR}-${String(i + 1).padStart(2, '0')}`, cal))),
    h('a', { class: 'year-more', href: monthHref('2028-01', null) }, 'Xem tiếp 1/1 – 25/1/2028, hết năm Đinh Mùi'),
    h('a', { class: 'pick', href: exportHref('dai-cat') }, 'Xuất sang lịch điện thoại'),
    ...ending('nam', today),
  );
}
