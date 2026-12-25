// Bảng luật "Kiêng hôm nay". Muốn đổi câu chữ hay thêm luật thì sửa ở đây; phần xếp, gộp, lọc nằm ở src/core/kieng.ts.
export { HOA_KY } from '../core/la-so';

export type Nhan = 'Lịch' | 'Tử Vi' | 'Bát Tự';

/** Những gì một luật được biết về ngày đang xét. */
export interface Ngay {
  can: string;
  chi: string;
  xung: 'nặng' | 'thường' | null;
  /** Sao hóa Kỵ theo can ngày và cung chứa sao đó trong lá số. */
  ky: { sao: string; cung: string; chi: string } | null;
  /** Tên trụ có chi bị chi ngày xung. */
  truXung: { tru: 'tháng' | 'ngày' | 'giờ'; chi: string }[];
  /** Thập thần của can ngày so với nhật chủ. */
  than: { ten: string; nhatChu: string } | null;
}

export interface Luat {
  id: string;
  nhan: Nhan;
  /** Số nhỏ đứng trước. */
  uuTien: number;
  /** Hai luật cùng ý trong một ngày thì gộp làm một. */
  y: string;
  khi: (n: Ngay) => boolean;
  /** Việc nên tránh, một câu. */
  cau: string;
  lyDo: (n: Ngay) => string;
  giaiThich: (n: Ngay) => string;
}

const lich = (id: string, uuTien: number, muc: Ngay['xung'], cau: string, them: string): Luat => ({
  id, nhan: 'Lịch', uuTien, y: 'viec-lon', cau,
  khi: (n) => n.xung === muc,
  lyDo: (n) => `Ngày ${n.chi} xung với tuổi của bạn${muc === 'nặng' ? ', can ngày cũng khắc' : ''}`,
  giaiThich: (n) => `Chi ${n.chi} đứng đối diện với chi năm sinh của bạn, lịch gọi là xung tuổi. ${them} Việc thường ngày và việc đã hẹn thì cứ làm bình thường.`,
});

const hoaKy = (id: string, cung: string, y: string, cau: string, veCung: string): Luat => ({
  id, nhan: 'Tử Vi', uuTien: cung === 'Mệnh' ? 3 : 5, y, cau,
  khi: (n) => n.ky?.cung === cung,
  lyDo: (n) => `${n.ky!.sao} hóa Kỵ vào cung ${cung}`,
  giaiThich: (n) => `Theo Tứ Hóa phái Việt, ngày can ${n.can} thì sao ${n.ky!.sao} hóa Kỵ. Trong lá số của bạn, sao này nằm ở cung ${cung} (${n.ky!.chi}), nói về ${veCung}. Hóa Kỵ được hiểu là chỗ dễ vướng, nên phần này hôm nay làm chậm lại một chút.`,
});

const xungTru = (id: string, tru: 'tháng' | 'ngày' | 'giờ', y: string, cau: string, veTru: string): Luat => {
  const tim = (n: Ngay) => n.truXung.find((t) => t.tru === tru);
  return {
    id, nhan: 'Bát Tự', uuTien: 4, y, cau,
    khi: (n) => tim(n) !== undefined,
    lyDo: (n) => `Ngày ${n.chi} xung chi ${tim(n)!.chi} ở trụ ${tru}`,
    giaiThich: (n) => `Trong Bát Tự, trụ ${tru} của bạn có chi ${tim(n)!.chi}, thường được xem là nói về ${veTru}. Ngày ${n.chi} đối diện với chi này nên phần đó dễ xáo trộn hơn. Nếu chưa gấp, bạn để sang ngày khác.`,
  };
};

const thapThan = (id: string, ten: string, y: string, cau: string, nghia: string): Luat => ({
  id, nhan: 'Bát Tự', uuTien: 6, y, cau,
  khi: (n) => n.than?.ten === ten,
  lyDo: (n) => `Can ${n.can} là ${ten} của nhật chủ ${n.than!.nhatChu}`,
  giaiThich: (n) => `Can ngày sinh của bạn là ${n.than!.nhatChu}. So với can đó, can ${n.can} của ngày này là ${ten}, ${nghia}`,
});

export const LUAT: Luat[] = [
  lich('xung-nang', 1, 'nặng', 'Giữ mồm giữ miệng, hoãn ký kết và quyết định lớn.', 'Can ngày cũng khắc can năm sinh nên lịch xếp vào mức nặng.'),
  lich('xung-tuoi', 2, 'thường', 'Giữ mồm giữ miệng, hạn chế quyết định lớn.', 'Can ngày không khắc can năm sinh nên chỉ ở mức thường.'),

  hoaKy('ky-menh', 'Mệnh', 'viec-lon', 'Tránh tự quyết việc lớn một mình trong ngày, hỏi ý một người trước.', 'chính bản thân bạn'),
  hoaKy('ky-phu-mau', 'Phụ Mẫu', 'nguoi-tren', 'Tránh cãi thầy hướng dẫn, người lớn; gửi bài cho thầy thì đọc lại.', 'cha mẹ, thầy cô và người trên'),
  hoaKy('ky-tu-tuc', 'Tử Tức', 'viec-phu', 'Tránh mở dự án riêng mới, chi tiền cho việc phụ.', 'con cái, cũng là những thứ mình tự gây dựng'),
  hoaKy('ky-tai-bach', 'Tài Bạch', 'tien', 'Tránh chi khoản lớn ngoài kế hoạch, chuyển tiền cho người lạ.', 'tiền bạc'),
  hoaKy('ky-huynh-de', 'Huynh Đệ', 'nhom', 'Tránh tranh cãi trong nhóm; chuyện dễ hiểu lầm thì gọi điện thay vì nhắn.', 'anh em, bạn bè và người cùng nhóm'),
  hoaKy('ky-dien-trach', 'Điền Trạch', 'nha-o', 'Tránh chuyển trọ, ký giấy thuê nhà.', 'nhà cửa, chỗ ở'),
  hoaKy('ky-phu-the', 'Phu Thê', 'tinh-cam', 'Tránh nói chuyện tình cảm nghiêm túc lúc đang bực.', 'người yêu, vợ chồng'),

  xungTru('tru-thang', 'tháng', 'cong-viec', 'Tránh xin nghỉ, đổi việc, nộp đơn khiếu nại ở chỗ làm, chỗ thực tập.', 'công việc và môi trường làm việc'),
  xungTru('tru-ngay', 'ngày', 'tinh-cam', 'Tránh hẹn hò lần đầu, quyết định chuyện tình cảm.', 'bản thân và người yêu'),
  xungTru('tru-gio', 'giờ', 'ke-hoach', 'Tránh đổi hướng khóa luận, bỏ dở kế hoạch đã lập.', 'kế hoạch dài hạn'),

  thapThan('than-that-sat', 'Thất Sát', 'nguoi-tren', 'Tránh đối đầu người có quyền, đừng hứa hạn chót gấp.', 'thường gắn với áp lực và người có quyền. Việc gì cần thương lượng thì xin thêm thời gian trước khi trả lời.'),
  thapThan('than-thuong-quan', 'Thương Quan', 'nguoi-tren', 'Tránh nói lời chê, bình luận gắt trên mạng, phản biện thầy trước đông người.', 'thường gắn với tài ăn nói và tính thẳng. Góp ý riêng, nói nhẹ thì dễ được nghe hơn.'),
  thapThan('than-kiep-tai', 'Kiếp Tài', 'tien', 'Tránh cho vay, hùn tiền, chia công không ghi rõ.', 'thường gắn với chuyện chia sẻ và tranh phần. Khoản nào chung thì ghi ra giấy là đủ yên tâm.'),
];
