import { HOA_KY, LUAT, type Ngay, type Nhan } from '../rules/kieng';
import type { BatTu } from './battu';
import { thapThan } from './battu-year';
import { CAN, CHI, type DayInfo } from './day';
import type { LaSo } from './la-so';

/** Phần riêng của mỗi người. Thiếu lá số hoặc giờ sinh thì các nguồn đó bỏ trống, không đoán. */
export interface Menh {
  laSo: LaSo | null;
  batTu: BatTu | null;
}
export interface Nguon {
  id: string;
  nhan: Nhan;
  lyDo: string;
  giaiThich: string;
}
export interface Kieng {
  cau: string;
  /** Nhiều hơn một nguồn khi hai luật trùng ý được gộp. */
  nguon: Nguon[];
}

const TOI_DA = 3;

function ngayOf(d: DayInfo, { laSo, batTu }: Menh): Ngay {
  const [can, chi] = d.canChi.split(' ') as [string, string];
  const c = CAN.indexOf(can as (typeof CAN)[number]);
  const doiDien = (CHI.indexOf(chi as (typeof CHI)[number]) + 6) % 12;
  const sao = HOA_KY[c]!;
  const cung = laSo?.find((x) => x.sao.includes(sao));
  // Trụ năm bỏ qua vì xung trụ năm chính là xung tuổi.
  const tru = batTu ? ([['tháng', batTu.month], ['ngày', batTu.day], ['giờ', batTu.hour]] as const) : [];
  return {
    can,
    chi,
    xung: d.kind === 'HUNG' ? (d.level === 'nặng' ? 'nặng' : 'thường') : null,
    ky: cung ? { sao, cung: cung.cung, chi: cung.chi } : null,
    truXung: tru.filter(([, t]) => t.chi === doiDien).map(([ten]) => ({ tru: ten, chi: CHI[doiDien]! })),
    than: batTu && { ten: thapThan(batTu.day.can, c), nhatChu: CAN[batTu.day.can]! },
  };
}

/** Tối đa 3 điều kiêng của ngày, xếp theo độ ưu tiên, trùng ý thì gộp. */
export function kiengOf(d: DayInfo, menh: Menh): Kieng[] {
  const n = ngayOf(d, menh);
  const theoY = new Map<string, Kieng>();
  for (const l of LUAT.filter((x) => x.khi(n)).sort((a, b) => a.uuTien - b.uuTien)) {
    const nguon = { id: l.id, nhan: l.nhan, lyDo: l.lyDo(n), giaiThich: l.giaiThich(n) };
    const co = theoY.get(l.y);
    if (co) co.nguon.push(nguon);
    else theoY.set(l.y, { cau: l.cau, nguon: [nguon] });
  }
  return [...theoY.values()].slice(0, TOI_DA);
}

/** Ngày có Hóa Kỵ vào cung Mệnh, để chấm đỏ trên lịch tháng. */
export const kyVaoMenh = (list: Kieng[]): boolean => list.some((k) => k.nguon.some((n) => n.id === 'ky-menh'));
