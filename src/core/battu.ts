// Bát Tự: năm đổi ở Lập Xuân, tháng đổi theo tiết khí, ngày đổi lúc 23h (đầu giờ Tý).
// Dùng giờ đồng hồ Việt Nam (+7), không hiệu chỉnh giờ mặt trời thực.
import { SunPosition } from 'astronomy-engine';
import { parseIso } from './amlich';
import { CAN, dayCanChi, yearCanChi, type CanChi } from './day';

/** 24 tiết khí theo hoàng kinh Mặt Trời, mỗi tiết 15°, bắt đầu từ 0°. */
const TIET_KHI = [
  'Xuân Phân', 'Thanh Minh', 'Cốc Vũ', 'Lập Hạ', 'Tiểu Mãn', 'Mang Chủng',
  'Hạ Chí', 'Tiểu Thử', 'Đại Thử', 'Lập Thu', 'Xử Thử', 'Bạch Lộ',
  'Thu Phân', 'Hàn Lộ', 'Sương Giáng', 'Lập Đông', 'Tiểu Tuyết', 'Đại Tuyết',
  'Đông Chí', 'Tiểu Hàn', 'Đại Hàn', 'Lập Xuân', 'Vũ Thủy', 'Kinh Trập',
];
const LAP_XUAN = 315;
/** Theo cặp can: Giáp Ất, Bính Đinh... */
const HANH = ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'];

export interface BatTu {
  year: CanChi;
  month: CanChi;
  day: CanChi;
  hour: CanChi;
  /** Can ngày kèm hành và âm dương, ví dụ "Mậu (Thổ dương)". */
  nhatChu: string;
  /** Tiết khí đang diễn ra lúc sinh. */
  tietKhi: string;
}

/** Bốn trụ từ ngày sinh dương lịch và giờ sinh "HH:MM" theo giờ Việt Nam. */
export function batTu(date: string, time: string): BatTu {
  const { month: solarMonth, year: solarYear } = parseIso(date);
  const lon = SunPosition(new Date(`${date}T${time}:00+07:00`)).elon;
  const clockHour = Number(time.slice(0, 2));

  const beforeLapXuan = solarMonth <= 2 && lon < LAP_XUAN;
  const year = yearCanChi(beforeLapXuan ? solarYear - 1 : solarYear);

  // Tháng Dần (0) từ Lập Xuân, mỗi tháng 30°. Can tháng Dần suy từ can năm (ngũ hổ độn).
  const monthIndex = Math.floor(((lon - LAP_XUAN + 360) % 360) / 30);
  const month = { can: (year.can * 2 + 2 + monthIndex) % 10, chi: (monthIndex + 2) % 12 };

  const civil = dayCanChi(date);
  const day = clockHour === 23 ? { can: (civil.can + 1) % 10, chi: (civil.chi + 1) % 12 } : civil;

  // Can giờ Tý suy từ can ngày (ngũ thử độn).
  const hourChi = Math.floor((clockHour + 1) / 2) % 12;
  const hour = { can: (day.can * 2 + hourChi) % 10, chi: hourChi };

  return {
    year,
    month,
    day,
    hour,
    nhatChu: `${CAN[day.can]} (${HANH[Math.floor(day.can / 2)]} ${day.can % 2 ? 'âm' : 'dương'})`,
    tietKhi: TIET_KHI[Math.floor(lon / 15) % 24]!,
  };
}
