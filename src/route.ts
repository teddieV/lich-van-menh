import type { Viec } from './core/day';
import type { ExportKind } from './core/ics';
import { isRealDate } from './core/profile';

export const FIRST = '2027-01-01';
export const LAST = '2028-01-25';
const VIEC: string[] = ['mo-hang', 'xin-viec', 'ky-ket', 'di-xa'] satisfies Viec[];

/** Vì sao không mở được đúng chỗ người dùng muốn: lịch chưa tới, đã hết, hoặc địa chỉ sai. */
export type Lac = 'chua-toi' | 'da-het' | 'sai';

export type Route =
  | { screen: 'ngay'; date: string; lac?: Lac }
  | { screen: 'thang'; month: string; viec: Viec | null }
  | { screen: 'nam' }
  | { screen: 'tong-quan' }
  | { screen: 'ho-so' }
  | { screen: 'xuat'; loai: ExportKind };

const inRange = (date: string) => date >= FIRST && date <= LAST;
export const clampDate = (date: string): string => (date < FIRST ? FIRST : date > LAST ? LAST : date);

export function parseRoute(hash: string, today: string): Route {
  const [path = '', query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [screen, arg = ''] = path.split('/');
  if (screen === 'nam' || screen === 'tong-quan' || screen === 'ho-so') return { screen };
  if (screen === 'xuat') {
    const loai = new URLSearchParams(query).get('loai') ?? '';
    return { screen, loai: loai === 'xung' || VIEC.includes(loai) ? (loai as ExportKind) : 'dai-cat' };
  }
  if (screen === 'ngay' && isRealDate(arg) && inRange(arg)) return { screen, date: arg };
  if (screen === 'thang' && isRealDate(`${arg}-01`) && inRange(`${arg}-01`)) {
    const viec = new URLSearchParams(query).get('viec') ?? '';
    return { screen, month: arg, viec: VIEC.includes(viec) ? (viec as Viec) : null };
  }
  const home = { screen: 'ngay', date: clampDate(today) } as const;
  if (screen) return { ...home, lac: 'sai' };
  if (inRange(today)) return home;
  return { ...home, lac: today < FIRST ? 'chua-toi' : 'da-het' };
}

export function notice(lac: Lac, today: string): string {
  if (lac === 'sai') return 'Không có trang này. Lịch chỉ gồm 1/1/2027 – 25/1/2028.';
  if (lac === 'da-het') return 'Lịch đã hết từ 25/1/2028. Đây là ngày cuối cùng.';
  return `Lịch bắt đầu từ 1/1/2027, còn ${(Date.parse(FIRST) - Date.parse(today)) / 864e5} ngày nữa. Đây là ngày đầu tiên.`;
}

const iso = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const addDays = (date: string, n: number) => iso(Date.parse(`${date}T00:00:00Z`) + n * 864e5);

/** Ngày cách n ngày; null nếu ra ngoài lịch. */
export function shiftDate(date: string, n: number): string | null {
  const next = addDays(date, n);
  return inRange(next) ? next : null;
}

export function shiftMonth(month: string, n: number): string | null {
  const [y, m] = month.split('-').map(Number) as [number, number];
  const next = iso(Date.UTC(y, m - 1 + n, 1));
  return inRange(next) ? next.slice(0, 7) : null;
}

/** 7 ngày từ thứ Hai đến Chủ Nhật của tuần chứa ngày này (có thể gồm ngày ngoài lịch). */
export function weekOf(date: string): string[] {
  const monday = addDays(date, -((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Mở app: hôm nay, hoặc ngày gần nhất kèm lời báo nếu hôm nay nằm ngoài lịch. */
export const HOME = '#/';
export const dayHref = (date: string) => `#/ngay/${date}`;
export const exportHref = (loai: ExportKind) => `#/xuat?loai=${loai}`;
export const monthHref = (month: string, viec: Viec | null) => `#/thang/${month}${viec ? `?viec=${viec}` : ''}`;
