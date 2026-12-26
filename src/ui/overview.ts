import { VIEC_NAME, viecList } from '../core/advice';
import type { Viec } from '../core/day';
import { dayOf, monthOf } from '../core/format';
import { dots, laChungChung, mocTheoGioSinh } from '../core/overview';
import type { Claim, Conflict, Convergence, Focus, SystemClaims, YearReport } from '../core/year-report';
import { dayHref } from '../route';
import { ending, h } from './dom';

const SYS_CLASS: Record<string, string> = { 'Bát Tự': 'sys-bt', 'Tử Vi': 'sys-tv', 'Bản Đồ Sao': 'sys-bds', 'Thần Số Học': 'sys-tsh' };
const sysClass = (system: string) => `sys ${SYS_CLASS[system] ?? ''}`;
const sysName = (system: string) => h('span', { class: `sys-name ${sysClass(system)}` }, system);

function dotRow(score: number, extra?: string): HTMLElement {
  return h('p', { class: 'dots' }, 'Độ cụ thể',
    h('span', { class: 'dots', role: 'img', 'aria-label': `${String(score).replace('.', ',')} trên 5` },
      ...dots(score).map((f) => h('span', { class: 'dot', style: `--fill:${f * 100}%` }))),
    extra);
}

const MOC_LECH = 'Mốc có thể lệch 2–3 tuần nếu giờ sinh sai vài phút';

/** Phần giải thích dài, bấm mới mở. */
const more = (label: string, ...body: HTMLElement[]) => h('details', { class: 'more' }, h('summary', {}, label), ...body);

type Index = Map<string, { claim: Claim; system: string }>;

export function overviewScreen(report: YearReport | null, today: string): HTMLElement {
  const head = h('header', { class: 'plate-thang plate-dem' }, h('h1', {}, 'Tổng quan'), h('p', {}, `Năm ${report?.year ?? 2027},`, h('br'), 'bốn hệ cùng soi'));
  const foot = ending('tong-quan', today, undefined, 'Tổng hợp từ các hệ truyền thống · chỉ để tham khảo');
  if (!report)
    return h('main', { class: 'overview' },
      head,
      h('p', { class: 'warn' }, 'Chưa có Tổng quan trên máy này. ', h('a', { href: '#/ho-so' }, 'Nạp file ho-so-app.json')),
      h('p', {}, 'Phần này viết riêng cho từng lá số. Hồ sơ nhập tay không có, vì Tổng quan được soạn riêng rồi đóng gói trong file. Lịch năm và lịch tháng vẫn dùng bình thường.'),
      ...foot);

  const index: Index = new Map(report.systems.flatMap((s) => s.claims.map((claim) => [claim.id, { claim, system: s.system }] as const)));
  /** Dòng nhắc mốc lệch, ghi rõ mã để tra lại ở phần Từng hệ. */
  const mocLech = (ids: string[]) => {
    const moc = mocTheoGioSinh(report.systems, ids);
    return moc.length > 0 && h('p', { class: 'moc-lech' }, `${moc.join(', ')}: ${MOC_LECH.toLowerCase()}.`);
  };

  const focusItem = (f: Focus, n: number | null) => {
    const viec = (list: string[]) => (list.length === Object.keys(VIEC_NAME).length ? 'cả bốn việc' : viecList(list as Viec[]).toLowerCase());
    return h('article', { class: 'focus' },
      h('div', { class: 'focus-head' },
        n !== null && h('span', { class: 'focus-n', 'aria-hidden': 'true' }, String(n)),
        h('div', {}, h('h3', {}, f.title), h('p', { class: 'focus-months' }, `Tháng ${f.months.map((m) => Number(m.slice(5))).join(', ')}`))),
      !!f.days?.length && h('div', { class: 'focus-days', role: 'group', 'aria-label': 'Ngày đại cát nên dùng, bấm để mở' },
        ...f.days.map((d) => h('a', { href: dayHref(d.date) }, h('b', {}, `${dayOf(d.date)}/${monthOf(d.date)}`), h('span', {}, viec(d.viec))))),
      h('ul', {}, ...f.actions.map((a) => h('li', {}, a))),
      mocLech(f.claimIds),
      more('Vì sao', h('p', {}, f.why)));
  };

  const convergence = (c: Convergence) =>
    h('article', { class: 'conv' },
      h('h3', {}, c.title),
      laChungChung(c) && h('p', { class: 'chung-chung' }, 'Chung chung, ai cũng thấy đúng'),
      h('p', {}, c.summary),
      dotRow(c.do_cu_the, `${c.systems.length} trên ${report.systems.length} hệ`),
      mocLech(c.claimIds),
      more('Căn cứ của từng hệ', h('div', { class: 'rows' }, ...c.claimIds.map((id) => {
        const { claim, system } = index.get(id)!;
        return h('div', {}, sysName(system), h('span', {}, claim.basis));
      }))));

  const conflict = (c: Conflict) =>
    h('article', { class: 'conv' },
      h('h3', {}, c.title),
      h('div', { class: 'rows' }, ...c.sides.map((s) => {
        const systems = [...new Set(s.claimIds.map((id) => index.get(id)!.system))];
        return h('div', {}, h('span', {}, ...(systems.length ? systems : ['Lịch ngày']).map(sysName)), h('span', {}, s.says));
      })),
      h('p', {}, c.note),
      mocLech(c.sides.flatMap((s) => s.claimIds)));

  const system = (s: SystemClaims) =>
    h('article', { class: `he ${sysClass(s.system)}` },
      h('h3', {}, s.system),
      s.soLieu && h('p', {}, s.soLieu),
      s.luuY && h('p', { class: 'moc-lech' }, s.luuY),
      more(`${s.claims.length} nhận định`,
        h('p', { class: 'small' }, s.cachTinh),
        ...s.claims.map((c) => h('div', { class: 'claim' },
          h('p', {}, c.claim),
          h('p', { class: 'small' }, `${c.id}${c.timing ? `, ${c.timing}` : ''}. Căn cứ: ${c.basis}`),
          c.theoGioSinh && h('p', { class: 'moc-lech' }, `${MOC_LECH}.`),
          dotRow(c.specificity, report.singletons.includes(c.id) ? 'chỉ hệ này nói' : undefined)))));

  const day = report.focus.filter((f) => f.loai === 'day-manh');
  const canh = report.focus.filter((f) => f.loai === 'canh-bao');
  const trongTam = h('section', {},
    h('h2', { class: 'good' }, `${day.length} trọng tâm nên đẩy mạnh`), ...day.map((f, i) => focusItem(f, i + 1)));
  const canhBao = canh.length > 0 && h('section', { class: 'dashed' },
    h('h2', { class: 'bad' }, 'Cảnh báo, cần để ý'), ...canh.map((f) => focusItem(f, null)));
  const hoiTu = h('section', {},
    h('h2', { class: 'good' }, `${report.convergences.length} điểm hội tụ`), ...report.convergences.map(convergence));
  const mauThuan = h('section', { class: 'dashed' },
    h('h2', { class: 'bad' }, `${report.conflicts.length} mâu thuẫn giữa các hệ`),
    h('p', {}, 'Không gộp được. Đừng dựa vào mục này để quyết định.'),
    ...report.conflicts.map(conflict));
  const tungHe = h('section', {}, h('h2', {}, 'Nhận định của từng hệ'), ...report.systems.map(system));

  const jump = (label: string, target: HTMLElement) =>
    h('button', { type: 'button', class: 'filter', onclick: () => target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }, label);

  return h('main', { class: 'overview' },
    head,
    h('p', {}, 'Bốn hệ cùng nói một điều chưa phải bằng chứng là điều đó đúng.'),
    h('nav', { class: 'jump', 'aria-label': 'Tới mục' },
      jump('Trọng tâm', trongTam), canhBao && jump('Cảnh báo', canhBao), jump('Hội tụ', hoiTu), jump('Mâu thuẫn', mauThuan), jump('Từng hệ', tungHe)),
    trongTam, canhBao, hoiTu, mauThuan, tungHe,
    ...foot);
}
