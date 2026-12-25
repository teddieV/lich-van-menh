import { VIEC_NAME, viecList } from '../core/advice';
import type { Viec } from '../core/day';
import { dayOf, monthOf } from '../core/format';
import { dots } from '../core/overview';
import type { Claim, Conflict, Convergence, Focus, SystemClaims, YearReport } from '../core/year-report';
import { dayHref } from '../route';
import { ending, h } from './dom';

const SYS_CLASS: Record<string, string> = { 'Bát Tự': 'sys-bt', 'Tử Vi': 'sys-tv', 'Bản Đồ Sao': 'sys-bds', 'Thần Số Học': 'sys-tsh' };
const sysClass = (system: string) => `sys ${SYS_CLASS[system] ?? ''}`;
const sysName = (system: string) => h('span', { class: `sys-name ${sysClass(system)}` }, system);

function dotRow(score: number, extra?: string): HTMLElement {
  return h('p', { class: 'dots' }, 'Độ cụ thể',
    h('span', { class: 'dots', style: 'margin:0', role: 'img', 'aria-label': `${String(score).replace('.', ',')} trên 5` },
      ...dots(score).map((f) => h('span', { class: 'dot', style: `--fill:${f * 100}%` }))),
    extra);
}

const theoGioSinh = (c: Claim) => c.theoGioSinh && h('span', { class: 'birth-time' }, 'Mốc theo giờ sinh');

/** Phần giải thích dài, bấm mới mở. */
const more = (label: string, ...body: HTMLElement[]) => h('details', { class: 'more' }, h('summary', {}, label), ...body);

type Index = Map<string, { claim: Claim; system: string }>;

const systemCard = (s: SystemClaims) =>
  h('section', { class: `sys-card ${sysClass(s.system)}` },
    h('h2', {}, s.system),
    h('p', {}, s.soLieu),
    s.luuY && h('p', { class: 'sys-note' }, s.luuY));

const convergence = (c: Convergence, total: number, index: Index) =>
  h('article', { class: 'conv' },
    h('div', { class: 'conv-head' }, h('h3', {}, c.title), h('span', { class: 'conv-count' }, `${c.systems.length} / ${total} hệ`)),
    h('p', {}, c.summary),
    more('Căn cứ của từng hệ', h('div', { class: 'rows' }, ...c.claimIds.map((id) => {
      const { claim, system } = index.get(id)!;
      return h('div', {}, sysName(system), h('span', {}, claim.basis, theoGioSinh(claim)));
    }))),
    dotRow(c.do_cu_the, c.chungChung ? 'câu chung chung, ai cũng thấy đúng' : undefined));

const conflict = (c: Conflict, index: Index) =>
  h('article', { class: 'conflict' },
    h('h3', {}, c.title),
    h('div', { class: 'rows' }, ...c.sides.map((s) => {
      const systems = [...new Set(s.claimIds.map((id) => index.get(id)!.system))];
      return h('div', {}, h('span', {}, ...(systems.length ? systems : ['Lịch ngày']).map(sysName)), h('span', {}, s.says));
    })),
    h('p', {}, c.note));

function focusItem(f: Focus, n: number | null): HTMLElement {
  const months = f.months.map((m) => Number(m.slice(5))).join(', ');
  const viec = (list: string[]) => (list.length === Object.keys(VIEC_NAME).length ? 'cả 4 việc' : viecList(list as Viec[]).toLowerCase());
  return h('article', { class: 'focus' },
    n !== null && h('span', { class: 'focus-n', 'aria-hidden': 'true' }, String(n)),
    h('div', {},
      h('h3', {}, f.title),
      h('p', { class: 'focus-months' }, `${f.loai === 'canh-bao' ? 'Tháng cần để ý' : 'Tháng nên đẩy mạnh'}: ${months}`),
      !!f.days?.length && h('div', { class: 'focus-days', role: 'group', 'aria-label': 'Ngày đại cát nên dùng' },
        ...f.days.map((d) => h('a', { href: dayHref(d.date) }, h('b', {}, `${dayOf(d.date)}/${monthOf(d.date)}`), viec(d.viec)))),
      h('ul', {}, ...f.actions.map((a) => h('li', {}, a))),
      more('Vì sao', h('p', {}, f.why))));
}

const claimList = (s: SystemClaims, singletons: string[]) =>
  h('details', { class: `claims ${sysClass(s.system)}` },
    h('summary', {}, s.system, h('span', {}, `${s.claims.length} nhận định`)),
    h('div', { class: 'claims-body' },
      h('p', { class: 'small' }, s.cachTinh),
      ...s.claims.map((c) => h('article', { class: 'claim' },
        h('p', {}, c.claim),
        h('p', { class: 'small' }, `${c.id}${c.timing ? ` · ${c.timing}` : ''}. Căn cứ: ${c.basis}`, theoGioSinh(c)),
        dotRow(c.specificity, singletons.includes(c.id) ? 'chỉ hệ này nói' : undefined)))));

export function overviewScreen(report: YearReport | null, today: string): HTMLElement {
  const head = (text: string) => h('header', {}, h('p', { class: 'label' }, 'Bốn hệ cùng soi'), h('h1', {}, `Tổng quan ${report?.year ?? 2027}`), h('p', { class: 'small' }, text));
  const foot = ending('tong-quan', today, undefined, 'Tổng hợp từ các hệ truyền thống · chỉ để tham khảo');
  if (!report)
    return h('main', { class: 'overview' },
      head('Phần này viết riêng cho từng lá số.'),
      h('p', { class: 'warn' }, 'Chưa có Tổng quan trên máy này. ', h('a', { href: '#/ho-so' }, 'Nạp file ho-so-app.json')),
      h('p', { class: 'small' }, 'Hồ sơ nhập tay không có phần này, vì Tổng quan được soạn riêng rồi đóng gói trong file. Lịch năm và lịch tháng vẫn dùng bình thường.'),
      ...foot);

  const index: Index = new Map(report.systems.flatMap((s) => s.claims.map((claim) => [claim.id, { claim, system: s.system }] as const)));
  const day = report.focus.filter((f) => f.loai === 'day-manh');
  const canh = report.focus.filter((f) => f.loai === 'canh-bao');

  const hoiTu = h('section', {},
    h('h2', { class: 'section-title good' }, 'Điểm hội tụ'),
    h('div', { class: 'stack' }, ...report.convergences.map((c) => convergence(c, report.systems.length, index))));
  const mauThuan = h('section', { class: 'dashed' },
    h('h2', { class: 'section-title' }, 'Mâu thuẫn · các hệ nói ngược nhau'),
    h('p', { class: 'small' }, 'Không gộp được. Đừng dựa vào mục này để quyết định.'),
    ...report.conflicts.map((c) => conflict(c, index)));
  const cook = h('section', { class: 'ink-block cook' },
    h('h2', { class: 'section-title' }, `Cook · ${day.length} trọng tâm ${report.year}`),
    ...day.map((f, i) => focusItem(f, i + 1)));
  const canhBao = canh.length > 0 && h('section', { class: 'dashed' },
    h('h2', { class: 'section-title' }, 'Cảnh báo · cần để ý'), ...canh.map((f) => focusItem(f, null)));

  const tungHe = h('section', {},
    h('h2', { class: 'section-title' }, 'Nhận định của từng hệ'),
    h('div', { class: 'sys-cards' }, ...report.systems.map(systemCard)),
    h('div', { class: 'stack' }, ...report.systems.map((s) => claimList(s, report.singletons))));

  const jump = (label: string, target: HTMLElement) =>
    h('button', { type: 'button', class: 'filter', onclick: () => target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, label);

  return h('main', { class: 'overview' },
    head('Bốn hệ cùng nói một điều chưa phải bằng chứng là điều đó đúng.'),
    h('nav', { class: 'jump', 'aria-label': 'Tới mục' }, jump('Trọng tâm', cook), jump('Hội tụ', hoiTu), jump('Mâu thuẫn', mauThuan), jump('Từng hệ', tungHe)),
    cook, canhBao, hoiTu, mauThuan, tungHe,
    ...foot);
}
