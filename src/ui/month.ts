import type { Calendar } from '../calendar';
import { loiDan, VIEC_ALL, VIEC_NAME } from '../core/advice';
import { bacNgay, type Bac, type DayInfo, type Viec } from '../core/day';
import { dayOf, lunarSpan, monthOf, weekday } from '../core/format';
import { kyVaoMenh } from '../core/kieng';
import { matchDays } from '../core/overview';
import { dayHref, exportHref, monthHref, shiftMonth } from '../route';
import { arrow, ending, h } from './dom';

const TEN_BAC: Record<Bac, string | null> = { 'dai-cat': 'đại cát', tot: 'ngày lành', 'xung-nang': 'xung nặng', xung: 'xung tuổi', thuong: null };
const lunarShort = (d: DayInfo) => `${d.lunar.day}/${d.lunar.month}`;

function cell(d: DayInfo, viec: Viec | null, today: string, menh: boolean): HTMLElement {
  const bac = bacNgay(d);
  const hop = viec !== null && d.viecHop.includes(viec);
  const first = d.lunar.day === 1;
  const label = [`${weekday(d.date)} ngày ${dayOf(d.date)}`, TEN_BAC[bac], `âm lịch ${lunarShort(d)}`, hop && `hợp ${VIEC_NAME[viec].toLowerCase()}`, menh && 'Hóa Kỵ vào Mệnh'];
  return h(
    'a',
    {
      class: `cell ${bac}${viec && !hop ? ' dim' : ''}${hop && bac === 'thuong' ? ' match' : ''}${menh ? ' ky-menh' : ''}`,
      href: dayHref(d.date),
      'aria-label': label.filter(Boolean).join(', '),
      'aria-current': d.date === today ? 'date' : null,
    },
    h('span', { class: 'cell-n' }, String(dayOf(d.date))),
    h('span', { class: `cell-l${first ? ' first' : ''}` }, first ? lunarShort(d) : String(d.lunar.day)),
  );
}

const dateBlock = (d: DayInfo) =>
  h('span', { class: `date-block ${bacNgay(d)}` }, h('span', { class: 'date-n' }, String(dayOf(d.date))), h('span', { class: 'date-wd' }, weekday(d.date)));

const chips = (d: DayInfo) => h('span', { class: 'chips' }, ...d.viecHop.map((v) => h('span', { class: 'fit-chip' }, VIEC_NAME[v])));
const greatCard = (d: DayInfo) =>
  h('a', { class: 'day-card', href: dayHref(d.date) }, dateBlock(d),
    h('span', {}, h('span', { class: 'small' }, `${d.canChi} · ${lunarShort(d)} âm · Trực ${d.truc}`), chips(d)));
const plainCard = (d: DayInfo) =>
  h('a', { class: 'day-card plain', href: dayHref(d.date) }, dateBlock(d),
    h('span', {}, h('span', { class: 'plain-tag' }, `Ngày thường · Trực ${d.truc}`), h('span', { class: 'small' }, `${d.canChi} · ${lunarShort(d)} âm`), chips(d)));

function goodList(month: string, days: DayInfo[], viec: Viec | null, cal: Calendar): HTMLElement {
  const { daiCat, thuong } = matchDays(days, viec);
  const total = daiCat.length + thuong.length;
  const what = viec ? `ngày hợp ${VIEC_NAME[viec].toLowerCase()}` : 'ngày đại cát';
  const laterDays = matchDays(cal.days.filter((d) => d.date.slice(0, 7) > month), viec);
  const later = total ? undefined : [...laterDays.daiCat, ...laterDays.thuong].sort((a, b) => a.date.localeCompare(b.date))[0];
  return h(
    'section',
    {},
    h('h2', { class: 'section-title good' }, total ? `${total} ${what} tháng này` : `Tháng này không có ${what}`),
    total > 0 && h('div', { class: 'cards' }, ...daiCat.map(greatCard), ...thuong.map(plainCard)),
    later && h('p', { class: 'small' }, 'Ngày gần nhất sau đó: ', h('a', { href: dayHref(later.date) }, `${weekday(later.date)}, ${dayOf(later.date)}/${monthOf(later.date)}/${later.date.slice(0, 4)}`)),
  );
}

export function monthScreen(month: string, viec: Viec | null, cal: Calendar, today: string): HTMLElement {
  const days = cal.days.filter((d) => d.date.startsWith(month));
  const blanks = (new Date(`${month}-01T00:00:00Z`).getUTCDay() + 6) % 7;
  const xung = days.filter((d) => d.kind === 'HUNG');
  const prev = shiftMonth(month, -1);
  const next = shiftMonth(month, 1);
  const legend: [Bac, string][] = [['dai-cat', 'Đại cát'], ['tot', 'Lành'], ['xung-nang', 'Xung nặng'], ['xung', 'Xung tuổi']];

  return h(
    'main',
    { class: 'month' },
    h('header', { class: 'bar' },
      arrow('prev', 'Về lịch năm', '#/nam', false),
      h('div', { class: 'bar-title' },
        h('h1', {}, `Tháng ${monthOf(`${month}-01`)} · ${month.slice(0, 4)}`),
        h('p', { class: 'small' }, `Âm lịch ${lunarSpan(days)}`)),
      arrow('next', 'Tháng sau', next && monthHref(next, viec))),
    h('div', { class: 'filters', role: 'group', 'aria-label': 'Lọc theo việc' },
      ...[null, ...VIEC_ALL].map((v) =>
        h('button', { type: 'button', class: 'filter', 'data-key': `loc-${v}`, 'aria-pressed': String(v === viec), onclick: () => location.replace(monthHref(month, v)) },
          v ? VIEC_NAME[v] : 'Tất cả'))),
    h('div', { class: 'grid-sheet' },
      h('div', { class: 'grid-head', 'aria-hidden': 'true' }, ...['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x) => h('span', {}, x))),
      h('div', { class: 'grid' }, ...Array.from({ length: blanks }, () => h('span', {})), ...days.map((d) => cell(d, viec, today, kyVaoMenh(cal.kieng.get(d.date)!))))),
    h('p', { class: 'legend' },
      ...legend.map(([bac, name]) => h('span', {}, h('i', { class: `swatch ${bac}` }), name)),
      !cal.thieu.laSo && h('span', {}, h('i', { class: 'dot-ky' }), 'Hóa Kỵ vào Mệnh, hỏi ý một người trước việc lớn'),
      h('span', {}, 'Số nhỏ là ngày âm')),
    cal.tuoi
      ? null
      : h('p', { class: 'warn' }, 'Chưa có hồ sơ nên lịch chưa tô được ngày đại cát, ngày xung. ', h('a', { href: '#/ho-so' }, 'Nạp hồ sơ')),
    (cal.tuoi || viec) && goodList(month, days, viec, cal),
    xung.length > 0 && h('section', { class: 'ink-block clash' },
      h('h2', {}, 'Ngày xung · giữ mồm giữ miệng'),
      ...xung.map((d) => h('a', { href: dayHref(d.date) }, dateBlock(d),
        h('span', {}, `${d.canChi} · `, d.level === 'nặng' ? h('b', {}, 'xung nặng') : 'xung tuổi', ` · Trực ${d.truc}`, h('br'), loiDan(d))))),
    h('a', { class: 'pick', href: exportHref(viec ?? 'dai-cat') }, viec ? `Xuất ngày hợp ${VIEC_NAME[viec].toLowerCase()} sang lịch` : 'Xuất sang lịch điện thoại'),
    prev && h('p', { class: 'step-back' }, h('a', { href: monthHref(prev, viec), 'data-nav': 'prev' }, `Tháng ${monthOf(`${prev}-01`)} trước đó`)),
    ...ending('thang', today, month),
  );
}
