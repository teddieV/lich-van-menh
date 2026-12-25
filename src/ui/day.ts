import type { Calendar } from '../calendar';
import { advice, starInfo, starNote, viecList } from '../core/advice';
import { bacNgay, type Bac, type DayInfo } from '../core/day';
import { hoaVan, mepGiay } from '../core/hoa-van';
import { dayOf, dayReason, lunarDayName, lunarYearName, monthOf, monthPillar, weekday } from '../core/format';
import { moon } from '../core/moon';
import { dayHref, HOME, type Lac, monthHref, notice, shiftDate, weekOf } from '../route';
import { arrow, ending, h, svg } from './dom';

const NHAN: Record<Bac, string> = {
  'dai-cat': 'Đại cát', tot: 'Ngày lành', 'xung-nang': 'Nên tránh', xung: 'Nên tránh', thuong: 'Ngày thường',
};

/** Phần tối của trăng: các nét khắc ngang, dài vừa bằng dây cung. */
const NET_KHAC = Array.from({ length: 15 }, (_, i) => {
  const y = 4 + i * 3.4;
  const half = Math.sqrt(27 ** 2 - (y - 28) ** 2);
  return `M${(28 - half).toFixed(1)} ${y.toFixed(1)}Q28 ${(y + (i % 3) - 1).toFixed(1)} ${(28 + half).toFixed(1)} ${y.toFixed(1)}`;
}).join('');

/** Bộ lọc in mộc bản cho số ngày: mép sờn và vân gỗ ngang. */
const inkFilter = () => {
  const s = svg('svg', { width: '0', height: '0', 'aria-hidden': 'true', class: 'defs' });
  s.innerHTML = '<filter id="moc-ban" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".05 .55" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 11 0 0 0 -2.75" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>';
  return s;
};

function moonSvg(lunarDay: number): SVGElement {
  const m = moon(lunarDay);
  return svg(
    'svg',
    { role: 'img', 'aria-label': `${m.name}, ngày ${lunarDay} âm lịch`, width: '56', height: '56', viewBox: '0 0 56 56' },
    svg('path', { d: NET_KHAC, class: 'moon-hatch' }),
    svg('circle', { cx: '28', cy: '28', r: '27', class: 'moon-disc' }),
    svg('path', { d: m.path, class: 'moon-lit' }),
  );
}

/** Dòng Trực: ngày lành mà không hợp việc nào thì nói rõ vì sao chưa phải đại cát. */
function trucText(d: DayInfo): string {
  if (d.viecHop.length) return `hợp ${viecList(d.viecHop).toLowerCase()}`;
  return d.kind === 'CAT' ? 'không hợp việc lớn, nên chưa phải đại cát' : '';
}

function weekStrip(date: string, cal: Calendar): HTMLElement {
  return h(
    'nav',
    { class: 'week', 'aria-label': 'Các ngày trong tuần' },
    ...weekOf(date).map((x, i) => {
      const d = cal.byDate.get(x);
      const wd = h('span', { class: 'week-wd' }, i === 6 ? 'CN' : `T${i + 2}`);
      const n = h('span', { class: 'week-n' }, String(dayOf(x)));
      if (!d) return h('span', { class: 'week-day off' }, wd, n);
      return h('a', { class: `week-day ${bacNgay(d)}`, href: dayHref(x), 'aria-current': x === date ? 'date' : null, 'aria-label': `${weekday(x)}, ngày ${dayOf(x)}, ${NHAN[bacNgay(d)].toLowerCase()}` }, wd, n);
    }),
  );
}

export function dayScreen(date: string, cal: Calendar, today: string, lac?: Lac): HTMLElement {
  const d = cal.byDate.get(date)!;
  const bac = bacNgay(d);
  const xung = d.kind === 'HUNG';
  const sao = starInfo(d.star);
  const { nen, tranh } = advice(d);
  const nhac = cal.reminders.get(date)!;
  const truc = trucText(d);
  const ghiChu = starNote(d);
  const prev = shiftDate(date, -1);
  const next = shiftDate(date, 1);

  const { dam, hinh, dau } = hoaVan(d);

  const top = [
    h(
      'header',
      { class: 'bar' },
      arrow('prev', 'Ngày trước', prev && dayHref(prev)),
      h('a', { class: 'bar-title', href: monthHref(date.slice(0, 7), null), 'aria-label': `Mở lịch tháng ${monthOf(date)}` },
        h('span', { class: 'bar-day' }, weekday(date)),
        h('span', { class: 'bar-month' }, `Tháng ${monthOf(date)}, ${date.slice(0, 4)}`)),
      arrow('next', 'Ngày sau', next && dayHref(next)),
    ),
    weekStrip(date, cal),
  ];
  const kind = h('div', { class: 'kind-row' },
    h('p', { class: 'kind' }, NHAN[bac]),
    h('p', { class: 'reason' }, dayReason(d, cal.tuoi)?.replace(' · ', ', ') ?? (!cal.tuoi && h('a', { href: '#/ho-so' }, 'Nạp hồ sơ để biết ngày hợp hay xung tuổi'))));
  const number = h('h1', { class: dayOf(date) > 9 ? 'number hai-so' : 'number', 'aria-label': `${weekday(date)}, ngày ${dayOf(date)} tháng ${monthOf(date)} năm ${date.slice(0, 4)}` }, String(dayOf(date)));
  const seal = dau && h('span', { class: `seal ${dau}` });
  const lunar = [
    h('div', { class: 'lunar' },
      moonSvg(d.lunar.day),
      h('div', {},
        h('div', { class: 'lunar-day' }, lunarDayName(d.lunar)),
        h('div', { class: 'small' }, `Ngày ${d.canChi}, tháng ${monthPillar(d.lunar)}, năm ${lunarYearName(d.lunar)}`))),
    d.daiCat && h('p', { class: 'fit' }, `Hợp ${viecList(d.viecHop).toLowerCase()}`),
    xung && h('p', { class: 'fit' }, 'Giữ mồm giữ miệng, hạn chế quyết định lớn'),
  ];

  return h(
    'main',
    { class: `day ${bac} ${dam ? 'dam' : 'nhe'}` },
    inkFilter(),
    lac && h('p', { class: 'notice', role: 'status' }, notice(lac, today)),
    ...(dam
      ? [h('div', { class: `plate ${hinh}` }, ...top, kind, number), h('article', { class: 'under' }, seal, ...lunar)]
      : [...top, h('article', { class: 'sheet', style: `--mep:${mepGiay()}` }, seal, kind, number, h('div', { class: `frieze ${hinh}` }), ...lunar)]),
    h('dl', { class: 'advice' },
      h('dt', { class: 'nen' }, 'Nên'), h('dd', {}, nen.join('. ')),
      h('dt', { class: 'tranh' }, 'Tránh'), h('dd', {}, tranh.join('. '))),
    h('section', { class: 'reminder' },
      h('h2', {}, date === today ? 'Lời nhắc hôm nay' : `Lời nhắc ngày ${dayOf(date)}/${monthOf(date)}`),
      h('p', { class: 'quote' }, nhac.text),
      h('p', { class: 'quote-source' }, h('b', {}, nhac.author), ', ', nhac.work)),
    h('section', { class: 'star' },
      h('span', { class: 'star-ring', lang: 'zh', 'aria-hidden': 'true' }, sao.han),
      h('div', {},
        h('h2', {}, `Sao ${d.star} `, h('span', { class: 'star-kind' }, `${d.hoangDao ? 'hoàng đạo' : 'hắc đạo'}`)),
        h('p', {}, sao.yNghia),
        ghiChu && h('p', { class: 'star-note' }, ghiChu),
        h('p', {}, h('b', {}, `Trực ${d.truc}`), truc && `: ${truc}`))),
    h('section', { class: 'hours' },
      h('h2', {}, 'Giờ hoàng đạo'),
      h('ul', {}, ...d.gioHoangDao.map((g) => {
        const [, chi, time] = /^(.+) \((.+)\)$/.exec(g)!;
        return h('li', {}, h('b', {}, chi), ` ${time!.replace('h–', '–')}`);
      }))),
    h('section', { class: 'directions', 'aria-label': 'Hướng xuất hành' },
      h('span', {}, h('span', { class: 'muted' }, 'Hỷ Thần '), h('b', {}, d.huong.hyThan)),
      h('span', {}, h('span', { class: 'muted' }, 'Tài Thần '), h('b', {}, d.huong.taiThan))),
    date !== today && !lac && h('p', { class: 'step-back' }, h('a', { href: HOME }, 'Về hôm nay')),
    ...ending(date === today ? 'ngay' : null, today, date.slice(0, 7)),
  );
}
