// Luật xem ngày, port từ reference/build_days.py.
import { julianDay, parseIso, solarToLunar, sunLongitude, type LunarDate } from './amlich';

export const CAN = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'] as const;
export const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'] as const;
const GIO = ['23h–1h', '1h–3h', '3h–5h', '5h–7h', '7h–9h', '9h–11h', '11h–13h', '13h–15h', '15h–17h', '17h–19h', '19h–21h', '21h–23h'];

/** 12 thần trực nhật, bắt đầu từ Thanh Long. */
const STARS = ['Thanh Long', 'Minh Đường', 'Thiên Hình', 'Chu Tước', 'Kim Quỹ', 'Kim Đường', 'Bạch Hổ', 'Ngọc Đường', 'Thiên Lao', 'Huyền Vũ', 'Tư Mệnh', 'Câu Trận'];
/** Vị trí hoàng đạo tính từ Thanh Long, dùng chung cho ngày và giờ. */
const HOANG_DAO = [0, 1, 4, 5, 7, 10];
/** Chi khởi Thanh Long của ngày, theo tháng âm 1..6 (tháng 7..12 lặp lại). */
const DAY_START = [0, 2, 4, 6, 8, 10];
/** Chi khởi Thanh Long của giờ, theo chi ngày Tý..Tỵ (Ngọ..Hợi lặp lại). */
const HOUR_START = [8, 10, 0, 2, 4, 6];
/** Theo can ngày Giáp..Mậu (Kỷ..Quý lặp lại). */
const HY_THAN = ['Đông Bắc', 'Tây Bắc', 'Tây Nam', 'Nam', 'Đông Nam'];
/** Theo can ngày Giáp..Quý. */
const TAI_THAN = ['Đông Nam', 'Đông Nam', 'Đông', 'Đông', 'Bắc', 'Nam', 'Tây Nam', 'Tây Nam', 'Tây', 'Tây Bắc'];
const TAM_NUONG = [3, 7, 13, 18, 22, 27];
const NGUYET_KY = [5, 14, 23];

/** 12 Trực, bắt đầu từ ngày có chi trùng chi tháng tiết khí. */
const TRUC = ['Kiến', 'Trừ', 'Mãn', 'Bình', 'Định', 'Chấp', 'Phá', 'Nguy', 'Thành', 'Thu', 'Khai', 'Bế'];
const TRUC_XAU = ['Phá', 'Nguy', 'Bế'];

export type Viec = 'mo-hang' | 'xin-viec' | 'ky-ket' | 'di-xa';
/** Việc và các Trực hợp với việc đó. */
const VIEC_TRUC: [Viec, string[]][] = [
  ['mo-hang', ['Mãn', 'Thành', 'Khai']],
  ['xin-viec', ['Kiến', 'Định', 'Thành', 'Khai']],
  ['ky-ket', ['Định', 'Thành', 'Khai']],
  ['di-xa', ['Kiến', 'Bình', 'Thành', 'Khai']],
];

export interface CanChi {
  can: number;
  chi: number;
}

export interface DayInfo {
  date: string;
  lunar: LunarDate;
  canChi: string;
  star: string;
  hoangDao: boolean;
  gioHoangDao: string[];
  huong: { hyThan: string; taiThan: string };
  tamNuong: boolean;
  nguyetKy: boolean;
  truc: string;
  kind: 'CAT' | 'HUNG' | 'THUONG';
  level: 'nặng' | 'thường' | 'tam hợp' | 'lục hợp' | null;
  daiCat: boolean;
  /** Việc hợp làm; có thể có cả ở ngày thường. */
  viecHop: Viec[];
}

export type Bac = 'dai-cat' | 'tot' | 'xung-nang' | 'xung' | 'thuong';

/** Bậc của ngày để tô màu trên lịch. */
export function bacNgay(d: DayInfo): Bac {
  if (d.daiCat) return 'dai-cat';
  if (d.kind === 'CAT') return 'tot';
  if (d.kind === 'HUNG') return d.level === 'nặng' ? 'xung-nang' : 'xung';
  return 'thuong';
}

export const canChiName = ({ can, chi }: CanChi) => `${CAN[can]} ${CHI[chi]}`;

/** Can chi của năm âm lịch, ví dụ 2027 là Đinh Mùi. */
export const yearCanChi = (lunarYear: number): CanChi => ({ can: (lunarYear + 6) % 10, chi: (lunarYear + 8) % 12 });

export function dayCanChi(date: string): CanChi {
  const { day, month, year } = parseIso(date);
  const jd = julianDay(day, month, year);
  return { can: (jd + 9) % 10, chi: (jd + 1) % 12 };
}

/** Trực của ngày. Ngày có giao tiết tính cả ngày theo tiết mới, nên xét Mặt Trời lúc 24h giờ Việt Nam. */
function trucOf(date: string, dayChi: number): string {
  const { day, month, year } = parseIso(date);
  const degrees = (sunLongitude(julianDay(day, month, year) + 5 / 24) * 180) / Math.PI;
  const monthChi = Math.floor(((degrees - 315 + 360) % 360) / 30) + 2;
  return TRUC[(dayChi - monthChi + 24) % 12]!;
}

const isXung = (a: number, b: number) => (a + 6) % 12 === b;
/** Can khắc nhau: mỗi can khắc can đứng sau nó 4 vị trí (Đinh–Quý, Kỷ–Quý...). */
const isCanKhac = (a: number, b: number) => (a + 4) % 10 === b || (b + 4) % 10 === a;

function hop(a: number, b: number): 'tam hợp' | 'lục hợp' | null {
  if (a !== b && (a - b + 12) % 4 === 0) return 'tam hợp';
  if ((a + b) % 12 === 1) return 'lục hợp';
  return null;
}

/** Thông tin một ngày. `tuoi` là can chi năm sinh; null thì chưa xếp loại tốt/xấu. */
export function dayInfo(date: string, tuoi: CanChi | null): DayInfo {
  const cc = dayCanChi(date);
  const lunar = solarToLunar(date);
  const starIndex = (cc.chi - DAY_START[(lunar.month - 1) % 6]! + 12) % 12;
  const hoangDao = HOANG_DAO.includes(starIndex);
  const hourStart = HOUR_START[cc.chi % 6]!;
  const tamNuong = TAM_NUONG.includes(lunar.day);
  const nguyetKy = NGUYET_KY.includes(lunar.day);

  const truc = trucOf(date, cc.chi);
  const sach = !tamNuong && !nguyetKy;

  let kind: DayInfo['kind'] = 'THUONG';
  let level: DayInfo['level'] = null;
  if (tuoi) {
    const quanHe = hop(cc.chi, tuoi.chi);
    if (isXung(cc.chi, tuoi.chi)) {
      kind = 'HUNG';
      level = isCanKhac(cc.can, tuoi.can) ? 'nặng' : 'thường';
    } else if (hoangDao && quanHe && sach) {
      kind = 'CAT';
      level = quanHe;
    }
  }

  const viecHop =
    kind !== 'HUNG' && hoangDao && sach ? VIEC_TRUC.filter(([, trucs]) => trucs.includes(truc)).map(([viec]) => viec) : [];
  const daiCat = kind === 'CAT' && !TRUC_XAU.includes(truc) && viecHop.length > 0;

  return {
    date,
    lunar,
    canChi: canChiName(cc),
    star: STARS[starIndex]!,
    hoangDao,
    gioHoangDao: HOANG_DAO.map((o) => (hourStart + o) % 12)
      .sort((a, b) => a - b)
      .map((g) => `${CHI[g]} (${GIO[g]})`),
    huong: { hyThan: HY_THAN[cc.can % 5]!, taiThan: TAI_THAN[cc.can]! },
    tamNuong,
    nguyetKy,
    truc,
    kind,
    level,
    daiCat,
    viecHop,
  };
}
