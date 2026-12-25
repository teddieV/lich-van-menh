// Lớp diễn giải: bảng tra cố định, không tính toán.
import type { DayInfo } from './day';

/** Việc theo sách của từng thần trực nhật: sao hoàng đạo ghi việc nên, sao hắc đạo ghi việc tránh. */
const THEO_SAO: Record<string, string> = {
  'Thanh Long': 'Cưới hỏi, khai trương, bắt đầu việc quan trọng',
  'Minh Đường': 'Gặp người có chức trách, nhận việc, trình bày ý kiến',
  'Thiên Hình': 'Kiện tụng, tranh chấp',
  'Chu Tước': 'Tranh cãi, nói lời nặng, kiện tụng',
  'Kim Quỹ': 'Cưới hỏi, việc tiền bạc, mua sắm lớn',
  'Kim Đường': 'Sửa nhà, chuyển chỗ, đi xa',
  'Bạch Hổ': 'Động thổ, sửa nhà',
  'Ngọc Đường': 'Học hành, viết lách, làm giấy tờ',
  'Thiên Lao': 'Khởi sự, dính vào giấy tờ pháp lý',
  'Huyền Vũ': 'Cho vay, để đồ quý hớ hênh, tin lời hứa miệng',
  'Tư Mệnh': 'Việc làm ban ngày, việc bếp núc nhà cửa',
  'Câu Trận': 'Chuyển nhà, xây dựng, mở việc mới',
};

export interface Advice {
  nen: string[];
  tranh: string[];
}

export function advice(d: DayInfo): Advice {
  const sao = THEO_SAO[d.star]!;
  const kieng = [
    ...(d.tamNuong ? ['Khởi hành xa và khởi sự (kiêng Tam Nương)'] : []),
    ...(d.nguyetKy ? ['Khởi hành xa và khởi sự (kiêng Nguyệt Kỵ)'] : []),
  ];
  if (d.kind === 'HUNG')
    return {
      nen: ['Việc thường ngày vẫn làm bình thường'],
      tranh: ['Khởi sự việc lớn, ký kết, cãi vã', ...(d.hoangDao ? [] : [sao]), ...kieng],
    };
  if (d.kind === 'CAT')
    return { nen: ['Khởi sự việc mới, phỏng vấn, nộp hồ sơ, ký kết, đi xa', sao], tranh: ['Không có điều kiêng riêng'] };
  if (d.hoangDao) return { nen: kieng.length ? ['Việc đang làm dở'] : [sao], tranh: kieng.length ? kieng : ['Không có điều kiêng riêng'] };
  return { nen: ['Việc đang làm dở, việc thường ngày'], tranh: [sao, ...kieng] };
}
