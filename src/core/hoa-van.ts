import { bacNgay, type Bac, type DayInfo } from './day';

export type Hinh = 'sen' | 'song' | 'dai-may' | 'dai-song' | 'net-but';
export type Dau = 'dau-cat' | 'dau-ky' | 'dau-ky-muc';
export interface HoaVan {
  /** Mức đậm: mảng màu tràn lên mép trên màn hình. Chỉ ngày đại cát và xung nặng. */
  dam: boolean;
  hinh: Hinh;
  dau: Dau | null;
}

const BANG: Record<Bac, HoaVan> = {
  'dai-cat': { dam: true, hinh: 'sen', dau: 'dau-cat' },
  'xung-nang': { dam: true, hinh: 'song', dau: 'dau-ky-muc' },
  tot: { dam: false, hinh: 'dai-may', dau: null },
  xung: { dam: false, hinh: 'dai-song', dau: 'dau-ky' },
  thuong: { dam: false, hinh: 'net-but', dau: null },
};

export const hoaVan = (d: DayInfo): HoaVan => BANG[bacNgay(d)];

/** clip-path cho tờ giấy xé mép. Tính theo % dọc cạnh nên tờ giấy cao thấp gì cũng vừa. */
export function mepGiay(): string {
  let seed = 11;
  const an = () => {
    seed = (seed * 16807) % 2147483647;
    return `${((seed / 2147483647) ** 2 * 5).toFixed(1)}px`;
  };
  const n = 44;
  const doc = Array.from({ length: n }, (_, i) => `${((i / n) * 100).toFixed(1)}%`);
  const nguoc = doc.map((_, i) => `${(100 - (i / n) * 100).toFixed(1)}%`);
  return `polygon(${[
    ...doc.map((p) => `${p} ${an()}`),
    ...doc.map((p) => `calc(100% - ${an()}) ${p}`),
    ...nguoc.map((p) => `${p} calc(100% - ${an()})`),
    ...nguoc.map((p) => `${an()} ${p}`),
  ].join(',')})`;
}
