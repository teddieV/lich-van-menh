// Lớp diễn giải: bảng tra cố định, không tính toán.
import { CAN, type DayInfo, type Viec } from './day';

export interface StarInfo {
  /** Chữ Hán đại diện, hiện trong vòng tròn. */
  han: string;
  yNghia: string;
  /** Việc mà ý nghĩa của sao khen, để đối chiếu với Trực của ngày. */
  thuan?: Viec;
}

/** Ý nghĩa theo sách của 12 thần trực nhật. */
const STARS: Record<string, StarInfo> = {
  'Thanh Long': { han: '青', yNghia: 'Đứng đầu các sao tốt, thuận việc vui và khởi đầu.', thuan: 'mo-hang' },
  'Minh Đường': { han: '明', yNghia: 'Dễ được người trên để ý, thuận việc trình bày ý kiến.', thuan: 'xin-viec' },
  'Thiên Hình': { han: '刑', yNghia: 'Dễ vướng tranh chấp, giấy tờ nên đọc kỹ.' },
  'Chu Tước': { han: '朱', yNghia: 'Dễ thị phi, cãi vã, giấy tờ dễ sai sót.' },
  'Kim Quỹ': { han: '匱', yNghia: 'Thuận việc tiền nong, cưới hỏi.' },
  'Kim Đường': { han: '堂', yNghia: 'Thuận việc nhà cửa, sắp xếp chỗ ở.' },
  'Bạch Hổ': { han: '白', yNghia: 'Dễ nóng vội, việc sửa nhà nên chậm lại.' },
  'Ngọc Đường': { han: '玉', yNghia: 'Thuận việc học, viết lách, làm giấy tờ.', thuan: 'ky-ket' },
  'Thiên Lao': { han: '牢', yNghia: 'Dễ bị bó buộc, chậm trễ.' },
  'Huyền Vũ': { han: '玄', yNghia: 'Dễ mất đồ, dễ tin nhầm lời hứa miệng.' },
  'Tư Mệnh': { han: '司', yNghia: 'Việc ban ngày thuận, buổi tối kém hơn.' },
  'Câu Trận': { han: '勾', yNghia: 'Dễ dây dưa, việc xây dựng nên chậm lại.' },
};

export const starInfo = (star: string): StarInfo => STARS[star]!;

export const VIEC_NAME: Record<Viec, string> = { 'mo-hang': 'Mở hàng', 'xin-viec': 'Xin việc', 'ky-ket': 'Ký kết', 'di-xa': 'Đi xa' };
export const VIEC_ALL = Object.keys(VIEC_NAME) as Viec[];

const capitalize = (s: string) => s[0]!.toUpperCase() + s.slice(1);
/** Danh sách việc viết liền một câu: "Mở hàng, ký kết". */
export const viecList = (viec: Viec[]) => capitalize(viec.map((v) => VIEC_NAME[v].toLowerCase()).join(', '));

/** Như trên, đủ cả bốn thì nói gọn. */
export const viecGon = (viec: Viec[]) => (viec.length === VIEC_ALL.length ? 'Cả bốn việc' : viecList(viec));

/** Dòng "Hợp: Xin việc · Ký kết"; ngày không hợp việc nào thì null. */
export const hopLine = (d: DayInfo): string | null => (d.viecHop.length ? `Hợp: ${d.viecHop.map((v) => VIEC_NAME[v]).join(' · ')}` : null);

/** Sao khen một việc mà ngày không hợp việc đó: nói rõ nên theo bên nào. Không có gì vênh thì null. */
export function starNote(d: DayInfo): string | null {
  if (!d.hoangDao) return null;
  if (d.kind === 'HUNG') return 'Sao tốt nhưng ngày xung tuổi, nên theo phần Kiêng.';
  const { thuan } = starInfo(d.star);
  if (!thuan || d.viecHop.includes(thuan)) return null;
  const viec = VIEC_NAME[thuan].toLowerCase();
  const kieng = d.tamNuong ? 'Tam Nương' : d.nguyetKy ? 'Nguyệt Kỵ' : null;
  if (kieng) return `Riêng ${viec} thì ngày kiêng ${kieng}, nên chọn ngày khác.`;
  return `Riêng ${viec} thì Trực ${d.truc} không hợp, nên chọn ngày khác.`;
}

const LOI_DAN_NANG = ['Hoãn ký kết, quyết định lớn. Nói ít, tránh tranh cãi.', 'Để việc lớn sang hôm khác. Bực thì đợi mai hãy trả lời.'];
const LOI_DAN = ['Đọc kỹ rồi hãy gửi, hãy ký. Việc lớn để hôm khác.', 'Không cho vay, không chuyển nhà.'];

/** Lời dặn ngắn cho ngày xung, cố định theo can của ngày. */
export function loiDan(d: DayInfo): string {
  const list = d.level === 'nặng' ? LOI_DAN_NANG : LOI_DAN;
  const can = CAN.indexOf(d.canChi.split(' ')[0] as (typeof CAN)[number]);
  return list[(can >> 1) % list.length]!;
}
