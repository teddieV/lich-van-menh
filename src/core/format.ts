import type { LunarDate } from './amlich';
import { canChiName, CHI, yearCanChi, type CanChi, type DayInfo } from './day';

const THANG_AM = ['Giêng', 'Hai', 'Ba', 'Tư', 'Năm', 'Sáu', 'Bảy', 'Tám', 'Chín', 'Mười', 'Mười Một', 'Chạp'];
const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export const weekday = (date: string): string => THU[new Date(`${date}T00:00:00Z`).getUTCDay()]!;
export const dayOf = (date: string): number => Number(date.slice(8));
export const monthOf = (date: string): number => Number(date.slice(5, 7));

export const lunarDayName = (l: LunarDate): string => `${l.day} tháng ${THANG_AM[l.month - 1]}${l.leap ? ' nhuận' : ''}`;
export const lunarYearName = (l: LunarDate): string => canChiName(yearCanChi(l.year));

/** Can chi tháng âm: tháng Giêng là Dần, can khởi theo can năm (ngũ hổ độn). */
export function monthPillar(l: LunarDate): string {
  const yearCan = yearCanChi(l.year).can;
  return canChiName({ can: (yearCan * 2 + 1 + l.month) % 10, chi: (l.month + 1) % 12 });
}

/** Vì sao ngày được xếp tốt hoặc nên tránh, ví dụ "Ngọ lục hợp tuổi Mùi". */
export function dayReason(d: DayInfo, tuoi: CanChi | null): string | null {
  if (!tuoi || d.kind === 'THUONG') return null;
  const chi = d.canChi.split(' ')[1];
  const tuoiChi = CHI[tuoi.chi];
  return d.kind === 'CAT' ? `${chi} ${d.level} tuổi ${tuoiChi}` : `${chi} xung tuổi ${tuoiChi}${d.level === 'nặng' ? ' · nặng' : ''}`;
}

/** Các tháng âm mà một tháng dương đi qua, ví dụ "tháng 5 – tháng 6 Đinh Mùi". */
/** Số âm trong ô lịch tháng, kèm tên ngày lễ nếu là Tết, mùng 1 hay rằm. */
export function lunarCell(l: LunarDate): { text: string; le: string | null } {
  if (l.day === 1) return l.month === 1 && !l.leap ? { text: 'Tết', le: 'Tết Nguyên Đán' } : { text: `1/${l.month}`, le: 'mùng 1' };
  return { text: String(l.day), le: l.day === 15 ? 'rằm' : null };
}

export function lunarSpan(days: DayInfo[]): string {
  const name = (l: LunarDate) => `tháng ${l.month}${l.leap ? ' nhuận' : ''}`;
  const [a, b] = [name(days[0]!.lunar), name(days.at(-1)!.lunar)];
  return `${a === b ? a : `${a} đến ${b}`} âm`;
}
