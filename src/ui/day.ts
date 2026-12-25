import type { Calendar } from '../calendar';
import { advice, starInfo, VIEC_NAME, viecList } from '../core/advice';
import { bacNgay, type Bac, type DayInfo } from '../core/day';
import { dayOf, dayReason, lunarDayName, lunarYearName, monthOf, monthPillar, weekday } from '../core/format';
import { moon } from '../core/moon';
import { dayHref, monthHref, shiftDate, weekOf } from '../route';
import { arrow, footNav, h, NOTE, svg } from './dom';

const NHAN: Record<Bac, string | null> = {
  'dai-cat': 'ĐẠI CÁT', tot: 'NGÀY TỐT', 'xung-nang': 'NÊN TRÁNH', xung: 'NÊN TRÁNH', thuong: null,
};

function moonSvg(lunarDay: number): SVGElement {
  const m = moon(lunarDay);
  return svg(
    'svg',
    { role: 'img', 'aria-label': `${m.name}, ngày ${lunarDay} âm lịch`, width: '56', height: '56', viewBox: '0 0 56 56' },
    svg('circle', { cx: '28', cy: '28', r: '27', class: 'moon-disc' }),
    svg('path', { d: m.path, class: 'moon-lit' }),
  );
}

/** Dòng Trực: ngày tốt mà không hợp việc nào thì nói rõ vì sao chưa phải đại cát. */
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
      return h('a', { class: `week-day ${bacNgay(d)}`, href: dayHref(x), 'aria-current': x === date ? 'date' : null, 'aria-label': `${weekday(x)}, ngày ${dayOf(x)}` }, wd, n);
    }),
  );
}

export function dayScreen(date: string, cal: Calendar, today: string): HTMLElement {
  const d = cal.byDate.get(date)!;
  const bac = bacNgay(d);
  const xung = d.kind === 'HUNG';
  const sao = starInfo(d.star);
  const { nen, tranh } = advice(d);
  const nhac = cal.reminders.get(date)!;
  const truc = trucText(d);
  const prev = shiftDate(date, -1);
  const next = shiftDate(date, 1);

  return h(
    'main',
    { class: `day ${bac}` },
    h(
      'header',
      { class: 'bar' },
      arrow('prev', 'Ngày trước', prev && dayHref(prev)),
      h('a', { class: 'bar-title', href: monthHref(date.slice(0, 7), null), 'aria-label': `Mở lịch tháng ${monthOf(date)}` },
        h('span', { class: 'label' }, `Tháng ${monthOf(date)} · ${date.slice(0, 4)}`),
        h('span', { class: 'bar-day' }, weekday(date))),
      arrow('next', 'Ngày sau', next && dayHref(next)),
    ),
    h(
      'article',
      { class: 'sheet' },
      d.kind !== 'THUONG' && h('span', { class: 'seal', lang: 'zh', 'aria-hidden': 'true' }, xung ? '忌' : '吉'),
      h('div', { class: 'sheet-top' },
        NHAN[bac] && h('span', { class: 'tag' }, NHAN[bac]),
        h('span', { class: 'reason' }, dayReason(d, cal.tuoi) ?? (cal.tuoi ? 'Ngày thường' : h('a', { href: '#/ho-so' }, 'Nạp hồ sơ để biết ngày hợp hay xung tuổi')))),
      h('h1', { class: 'number', 'aria-label': `${weekday(date)}, ngày ${dayOf(date)} tháng ${monthOf(date)} năm ${date.slice(0, 4)}` }, String(dayOf(date))),
      h('div', { class: 'lunar' },
        moonSvg(d.lunar.day),
        h('div', {},
          h('div', { class: 'lunar-day' }, lunarDayName(d.lunar)),
          h('div', { class: 'small' }, `Ngày ${d.canChi} · tháng ${monthPillar(d.lunar)} · năm ${lunarYearName(d.lunar)}`))),
      d.daiCat && h('div', { class: 'fit' }, h('span', { class: 'small' }, 'Hợp'), ...d.viecHop.map((v) => h('span', { class: 'fit-chip' }, VIEC_NAME[v]))),
    ),
    h('section', { class: 'ink-block reminder' },
      h('h2', {}, 'Lời nhắc hôm nay'),
      h('p', { class: 'quote' }, nhac.text),
      nhac.note && h('p', { class: 'quote-note' }, nhac.note),
      h('p', { class: 'quote-source' }, nhac.source)),
    xung && h('p', { class: 'warn' }, 'Giữ mồm giữ miệng, hạn chế quyết định lớn.'),
    h('section', { class: 'star' },
      h('span', { class: 'star-ring', lang: 'zh', 'aria-hidden': 'true' }, sao.han),
      h('div', {},
        h('h2', {}, `Sao ${d.star} `, h('span', { class: 'star-kind' }, `· ${d.hoangDao ? 'hoàng đạo' : 'hắc đạo'}`)),
        h('p', {}, sao.yNghia),
        h('p', {}, h('b', {}, `Trực ${d.truc}`), truc && `: ${truc}`))),
    h('dl', { class: 'advice' },
      h('dt', { class: 'nen' }, 'Nên'), h('dd', {}, nen.join('. ')),
      h('dt', { class: 'tranh' }, 'Tránh'), h('dd', {}, tranh.join('. '))),
    h('section', { class: 'hours' },
      h('h2', { class: 'section-title' }, 'Giờ hoàng đạo'),
      h('ul', {}, ...d.gioHoangDao.map((g) => {
        const [, chi, time] = /^(.+) \((.+)\)$/.exec(g)!;
        return h('li', {}, h('b', {}, chi), ` ${time!.replace('h–', '–')}`);
      }))),
    h('section', { class: 'directions', 'aria-label': 'Hướng xuất hành' },
      h('span', {}, h('span', { class: 'muted' }, 'Hỷ Thần '), h('b', {}, d.huong.hyThan)),
      h('span', {}, h('span', { class: 'muted' }, 'Tài Thần '), h('b', {}, d.huong.taiThan))),
    footNav(['Hôm nay', dayHref(today)], ['Lịch tháng', monthHref(date.slice(0, 7), null)], ['Hồ sơ', '#/ho-so']),
    h('footer', { class: 'dock' }, weekStrip(date, cal), h('p', { class: 'note' }, NOTE)),
  );
}
