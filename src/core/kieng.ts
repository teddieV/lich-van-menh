import { HOA_KY, LUAT, RANH_GIOI, type Luat, type Ngay, type Nhan } from '../rules/kieng';
import type { BatTu } from './battu';
import { thapThan } from './battu-year';
import { CAN, CHI, type DayInfo, type Viec } from './day';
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

export interface KiengNgay {
  /** Kiêng chính, tối đa 3 điều. */
  chinh: Kieng[];
  /** Nguồn yếu đứng một mình, không cùng mảng với nguồn nào khác trong ngày. */
  nhe: Kieng[];
  /** Tam Nương, Nguyệt Kỵ: ai cũng như nhau, không theo lá số. */
  chung: string | null;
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

/** Điều kiêng của một ngày. `chon` cho biết dùng cách nói thứ mấy của luật; mặc định là câu đầu. */
export function kiengOf(d: DayInfo, menh: Menh, chon: (id: string) => number = () => 0): KiengNgay {
  const n = ngayOf(d, menh);
  const khop = LUAT.filter((l) => l.khi(n)).sort((a, b) => a.uuTien - b.uuTien);
  const viet = (l: Luat): Kieng => ({
    cau: l.cau[chon(l.id) % l.cau.length]!,
    nguon: [{ id: l.id, nhan: l.nhan, lyDo: l.lyDo(n), giaiThich: l.giaiThich(n) }],
  });
  const lenChinh = (l: Luat) => l.chinh || khop.some((x) => x !== l && x.mang === l.mang);

  const theoY = new Map<string, Kieng>();
  for (const l of khop.filter(lenChinh)) {
    const co = theoY.get(l.y);
    if (co) co.nguon.push(...viet(l).nguon);
    else theoY.set(l.y, viet(l));
  }
  const chung = d.tamNuong ? 'Tam Nương' : d.nguyetKy ? 'Nguyệt Kỵ' : null;
  return {
    chinh: [...theoY.values()].slice(0, TOI_DA),
    nhe: khop.filter((l) => !lenChinh(l)).map(viet),
    chung: chung && `Kiêng chung (không theo lá số): ${chung}, tránh khởi hành xa và khởi sự.`,
  };
}

/** Cả cuốn lịch. Mỗi lần một luật khớp thì chuyển sang cách nói kế tiếp, đếm từ ngày đầu lịch nên mở lại vẫn ra đúng câu đó. */
export function kiengLich(days: DayInfo[], menh: Menh): Map<string, KiengNgay> {
  const lan = new Map<string, number>();
  return new Map(
    days.map((d) => {
      const k = kiengOf(d, menh, (id) => lan.get(id) ?? 0);
      for (const { id } of [...k.chinh, ...k.nhe].flatMap((x) => x.nguon)) lan.set(id, (lan.get(id) ?? 0) + 1);
      return [d.date, k];
    }),
  );
}

const THU_TU_VIEC: Viec[] = ['xin-viec', 'mo-hang', 'ky-ket', 'di-xa'];

/** Việc hợp và điều kiêng cùng mảng: câu nói rõ phần nào làm được, phần nào khoan. Mỗi việc, mỗi điều kiêng chỉ góp một câu. */
export function ranhGioi(d: DayInfo, k: KiengNgay): string[] {
  const con = new Set([...k.chinh, ...k.nhe].flatMap((x) => x.nguon.map((n) => n.id)));
  return THU_TU_VIEC.filter((v) => d.viecHop.includes(v)).flatMap((v) => {
    const id = [...con].find((x) => RANH_GIOI[v][x]);
    if (!id) return [];
    con.delete(id);
    return RANH_GIOI[v][id]!;
  });
}

/** Ngày có Hóa Kỵ vào cung Mệnh, để chấm đỏ trên lịch tháng. */
export const kyVaoMenh = (k: KiengNgay): boolean => k.chinh.some((x) => x.nguon.some((n) => n.id === 'ky-menh'));
