import { clampDate, HOME, monthHref, type Route } from '../route';

type Child = Node | string | null | false | undefined;
type Props = Record<string, string | number | boolean | null | undefined | ((e: Event) => void)>;

/** Tạo phần tử. Chữ luôn đi qua text node nên dữ liệu trong file hồ sơ không chèn được HTML. */
export function h(tag: string, props: Props = {}, ...children: Child[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  el.append(...children.filter((c): c is Node | string => c !== null && c !== undefined && c !== false));
  return el;
}

const SVG = 'http://www.w3.org/2000/svg';
export function svg(tag: string, attrs: Record<string, string>, ...children: SVGElement[]): SVGElement {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...children);
  return el;
}

/** Nút tròn lùi/tiến; hết lịch thì hiện mờ, không bấm được. */
export const arrow = (dir: 'prev' | 'next', label: string, href: string | null, swipe = true) =>
  h(href ? 'a' : 'span', { class: 'arrow', 'data-nav': swipe && dir, 'data-key': dir, 'aria-label': label, href, role: href ? null : 'link', 'aria-disabled': href ? null : 'true' }, dir === 'prev' ? '‹' : '›');

export const NOTE = 'Tính theo lịch can chi truyền thống · chỉ để tham khảo';

type Tab = Exclude<Route['screen'], 'xuat'>;

/** Cuối mọi màn: dòng ghi chú rồi thanh chuyển màn dính đáy. `current` là null khi màn không thuộc mục nào. */
export function ending(current: Tab | null, today: string, month = clampDate(today).slice(0, 7), note = NOTE): HTMLElement[] {
  const tabs: [Tab, string, string][] = [
    ['ngay', 'Hôm nay', HOME],
    ['thang', 'Tháng', monthHref(month, null)],
    ['nam', 'Cả năm', '#/nam'],
    ['tong-quan', 'Tổng quan', '#/tong-quan'],
    ['ho-so', 'Hồ sơ', '#/ho-so'],
  ];
  return [
    h('footer', {}, h('p', { class: 'note' }, note)),
    h('nav', { class: 'tabs', 'aria-label': 'Các màn' }, ...tabs.map(([s, label, href]) => h('a', { href, 'aria-current': s === current ? 'page' : null }, label))),
  ];
}
