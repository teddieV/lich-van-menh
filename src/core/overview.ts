import { canChiName, yearCanChi, type CanChi, type DayInfo, type Viec } from './day';

export interface BacCount {
  daiCat: number;
  /** Ngày tốt nhưng chưa phải đại cát. */
  tot: number;
  /** Gồm cả xung nặng. */
  xung: number;
}

export function countBac(days: DayInfo[]): BacCount {
  const count = (test: (d: DayInfo) => boolean) => days.filter(test).length;
  return {
    daiCat: count((d) => d.daiCat),
    tot: count((d) => d.kind === 'CAT' && !d.daiCat),
    xung: count((d) => d.kind === 'HUNG'),
  };
}

/** Dòng phụ của lịch năm: năm âm bắt đầu từ mùng 1 Tết, có trùng tuổi không, tiểu hạn ở cung nào. */
export function yearLine(days: DayInfo[], tuoi: CanChi | null, tieuHan: string | null): string {
  const tet = days.find((d) => d.lunar.day === 1 && d.lunar.month === 1)!;
  const nam = yearCanChi(tet.lunar.year);
  const [, m, d] = tet.date.split('-').map(Number);
  const rieng = [tuoi?.chi === nam.chi && 'trùng tuổi', tuoi && tieuHan && `tiểu hạn ở ${tieuHan}`].filter(Boolean).join(', ');
  return `${canChiName(nam)} từ ${d}/${m}${rieng && ` · ${rieng}`}`;
}

/** Ngày hiện trong danh sách dưới lịch tháng: đại cát trước, rồi ngày thường hợp việc đang lọc. */
export function matchDays(days: DayInfo[], viec: Viec | null): { daiCat: DayInfo[]; thuong: DayInfo[] } {
  const hop = viec ? days.filter((d) => d.viecHop.includes(viec)) : days.filter((d) => d.daiCat);
  return { daiCat: hop.filter((d) => d.daiCat), thuong: hop.filter((d) => !d.daiCat) };
}

/** Điểm 1..5 thành 5 chấm; 0.5 là nửa chấm. */
export function dots(score: number): number[] {
  const rounded = Math.round(score * 2) / 2;
  return Array.from({ length: 5 }, (_, i) => Math.min(1, Math.max(0, rounded - i)));
}
