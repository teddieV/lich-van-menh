// Bảng luật "Kiêng hôm nay". Muốn đổi câu chữ hay thêm luật thì sửa ở đây; phần xếp, gộp, lọc nằm ở src/core/kieng.ts.
import type { Viec } from '../core/day';

export { HOA_KY } from '../core/la-so';

/** Mảng đời sống. Luật có `chinh: false` đứng một mình là lưu ý nhẹ, cùng mảng với một luật khác trong ngày mới thành kiêng chính. */
export type Mang = 'quan-he' | 'tien' | 'tinh-cam' | 'cong-viec' | 'nha-o' | 'ban-than';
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
  mang: Mang;
  /** Luôn là kiêng chính, không cần nguồn khác cùng mảng. */
  chinh: boolean;
  khi: (n: Ngay) => boolean;
  /** 3–4 cách nói cùng một ý, xoay vòng theo lần luật này khớp để không lặp câu trong 20 ngày. */
  cau: string[];
  lyDo: (n: Ngay) => string;
  giaiThich: (n: Ngay) => string;
}

const lich = (id: string, uuTien: number, muc: Ngay['xung'], cau: string[], them: string): Luat => ({
  id, nhan: 'Lịch', uuTien, y: 'viec-lon', mang: 'ban-than', chinh: true, cau,
  khi: (n) => n.xung === muc,
  lyDo: (n) => `Ngày ${n.chi} xung với tuổi của bạn${muc === 'nặng' ? ', can ngày cũng khắc' : ''}`,
  giaiThich: (n) => `Chi ${n.chi} đứng đối diện với chi năm sinh của bạn, lịch gọi là xung tuổi. ${them} Việc thường ngày và việc đã hẹn thì cứ làm bình thường.`,
});

const hoaKy = (id: string, cung: string, y: string, mang: Mang, veCung: string, cau: string[]): Luat => ({
  id, nhan: 'Tử Vi', uuTien: cung === 'Mệnh' ? 3 : 5, y, mang, chinh: cung === 'Mệnh', cau,
  khi: (n) => n.ky?.cung === cung,
  lyDo: (n) => `${n.ky!.sao} hóa Kỵ vào cung ${cung}`,
  giaiThich: (n) => `Theo Tứ Hóa phái Việt, ngày can ${n.can} thì sao ${n.ky!.sao} hóa Kỵ. Trong lá số của bạn, sao này nằm ở cung ${cung} (${n.ky!.chi}), nói về ${veCung}. Hóa Kỵ được hiểu là chỗ dễ vướng, nên phần này hôm nay làm chậm lại một chút.`,
});

const xungTru = (id: string, tru: 'tháng' | 'ngày' | 'giờ', y: string, mang: Mang, veTru: string, cau: string[]): Luat => {
  const tim = (n: Ngay) => n.truXung.find((t) => t.tru === tru);
  return {
    id, nhan: 'Bát Tự', uuTien: 4, y, mang, chinh: tru !== 'giờ', cau,
    khi: (n) => tim(n) !== undefined,
    lyDo: (n) => `Ngày ${n.chi} xung chi ${tim(n)!.chi} ở trụ ${tru}`,
    giaiThich: (n) => `Trong Bát Tự, trụ ${tru} của bạn có chi ${tim(n)!.chi}, thường được xem là nói về ${veTru}. Ngày ${n.chi} đối diện với chi này nên phần đó dễ xáo trộn hơn. Nếu chưa gấp, bạn để sang ngày khác.`,
  };
};

const thapThan = (id: string, ten: string, y: string, mang: Mang, nghia: string, cau: string[]): Luat => ({
  id, nhan: 'Bát Tự', uuTien: 6, y, mang, chinh: false, cau,
  khi: (n) => n.than?.ten === ten,
  lyDo: (n) => `Can ${n.can} là ${ten} của nhật chủ ${n.than!.nhatChu}`,
  giaiThich: (n) => `Can ngày sinh của bạn là ${n.than!.nhatChu}. So với can đó, can ${n.can} của ngày này là ${ten}, ${nghia}`,
});

export const LUAT: Luat[] = [
  lich('xung-nang', 1, 'nặng', [
    'Giữ mồm giữ miệng, hoãn ký kết và quyết định lớn.',
    'Nói ít lại một chút, việc ký kết hay quyết định lớn để hôm khác.',
    'Tránh chốt việc lớn hay đặt bút ký; bực thì đợi mai hãy trả lời.',
    'Tránh lời nặng, việc quan trọng dời sang ngày khác.',
  ], 'Can ngày cũng khắc can năm sinh nên lịch xếp vào mức nặng.'),
  lich('xung-tuoi', 2, 'thường', [
    'Giữ mồm giữ miệng, hạn chế quyết định lớn.',
    'Nói năng chậm rãi, chưa nên quyết việc lớn.',
    'Tránh to tiếng, việc lớn cứ nghĩ thêm một hôm.',
    'Tránh vội gật đầu với chuyện lớn, lời khó nghe thì để lại.',
  ], 'Can ngày không khắc can năm sinh nên chỉ ở mức thường.'),

  hoaKy('ky-menh', 'Mệnh', 'viec-lon', 'ban-than', 'chính bản thân bạn', [
    'Tránh tự quyết việc lớn một mình trong ngày, hỏi ý một người trước.',
    'Việc lớn đừng quyết một mình, kể cho một người bạn tin rồi hãy chốt.',
    'Tránh chốt chuyện quan trọng khi chưa hỏi thêm ai.',
    'Trước khi quyết việc lớn, nhờ một người nhìn lại giúp.',
  ]),
  hoaKy('ky-phu-mau', 'Phụ Mẫu', 'nguoi-tren', 'quan-he', 'cha mẹ, thầy cô và người trên', [
    'Tránh cãi thầy hướng dẫn, người lớn; gửi bài cho thầy thì đọc lại.',
    'Nói với thầy cô, bố mẹ nhẹ nhàng hơn; bài gửi thầy soát lại một lượt.',
    'Tránh trả lời người lớn lúc đang khó chịu; email cho thầy đọc lại rồi gửi.',
    'Khác ý với thầy hay bố mẹ thì khoan cãi, kiểm tra bài trước khi nộp.',
  ]),
  hoaKy('ky-tu-tuc', 'Tử Tức', 'viec-phu', 'cong-viec', 'con cái, cũng là những thứ mình tự gây dựng', [
    'Tránh mở dự án riêng mới, chi tiền cho việc phụ.',
    'Ý tưởng dự án mới cứ ghi lại, khoan bắt tay và khoan chi tiền.',
    'Tránh nhận thêm việc phụ hay mua đồ cho dự án riêng.',
    'Dự án riêng thì làm tiếp cái đang có, chưa mở thêm cái mới.',
  ]),
  hoaKy('ky-tai-bach', 'Tài Bạch', 'tien', 'tien', 'tiền bạc', [
    'Tránh chi khoản lớn ngoài kế hoạch, chuyển tiền cho người lạ.',
    'Món đắt tiền chưa định mua thì để qua hôm nay; kiểm tra kỹ người nhận khi chuyển khoản.',
    'Tránh mua sắm theo hứng, không chuyển tiền cho người chưa quen.',
    'Khoản lớn chưa có trong kế hoạch thì khoan chi, tin nhắn đòi chuyển tiền thì gọi hỏi lại.',
  ]),
  hoaKy('ky-huynh-de', 'Huynh Đệ', 'nhom', 'quan-he', 'anh em, bạn bè và người cùng nhóm', [
    'Tránh tranh cãi trong nhóm; chuyện dễ hiểu lầm thì gọi điện thay vì nhắn.',
    'Bạn cùng nhóm nói khác ý thì hỏi lại cho rõ, khoan cãi trong nhóm chat.',
    'Tránh nhắn lúc bực với bạn bè, gọi một cuộc sẽ dễ hiểu nhau hơn.',
    'Chuyện chia việc trong nhóm nên nói trực tiếp, tránh lời qua tiếng lại.',
  ]),
  hoaKy('ky-dien-trach', 'Điền Trạch', 'nha-o', 'nha-o', 'nhà cửa, chỗ ở', [
    'Tránh chuyển trọ, ký giấy thuê nhà.',
    'Xem phòng thì được, đặt cọc hay ký thuê để hôm khác.',
    'Tránh dọn chỗ ở, giấy thuê nhà cứ mang về đọc kỹ.',
    'Chuyện nhà trọ khoan chốt, hỏi thêm chủ nhà những điều chưa rõ.',
  ]),
  hoaKy('ky-phu-the', 'Phu Thê', 'tinh-cam', 'tinh-cam', 'người yêu, vợ chồng', [
    'Tránh nói chuyện tình cảm nghiêm túc lúc đang bực.',
    'Có giận người yêu thì đợi nguôi rồi hãy nói chuyện.',
    'Tránh lôi chuyện cũ ra nói với người thương.',
    'Chuyện hai người cần nói kỹ thì chọn lúc cả hai thoải mái.',
  ]),

  xungTru('tru-thang', 'tháng', 'cong-viec', 'cong-viec', 'công việc và môi trường làm việc', [
    'Tránh xin nghỉ, đổi việc, nộp đơn khiếu nại ở chỗ làm, chỗ thực tập.',
    'Muốn nghỉ hay đổi chỗ thực tập thì nghĩ thêm vài hôm, chưa nộp đơn vội.',
    'Có gì chưa ưng ở chỗ làm thì ghi lại, khoan khiếu nại.',
    'Tránh quyết chuyện đi hay ở với công việc hiện tại.',
  ]),
  xungTru('tru-ngay', 'ngày', 'tinh-cam', 'tinh-cam', 'bản thân và người yêu', [
    'Tránh hẹn hò lần đầu, quyết định chuyện tình cảm.',
    'Buổi hẹn đầu nên chọn ngày khác, chuyện tình cảm chưa cần quyết.',
    'Tránh tỏ tình hay chia tay, để lòng lắng lại đã.',
    'Chuyện yêu đương cứ thong thả, khoan đưa ra câu trả lời.',
  ]),
  xungTru('tru-gio', 'giờ', 'ke-hoach', 'cong-viec', 'kế hoạch dài hạn', [
    'Tránh đổi hướng khóa luận, bỏ dở kế hoạch đã lập.',
    'Thấy nản với kế hoạch thì nghỉ một chút, khoan bỏ.',
    'Khóa luận cứ theo hướng cũ, ý mới ghi ra để hỏi thầy sau.',
    'Tránh xóa đi làm lại kế hoạch dài hạn.',
  ]),

  thapThan('than-that-sat', 'Thất Sát', 'nguoi-tren', 'quan-he', 'thường gắn với áp lực và người có quyền. Việc gì cần thương lượng thì xin thêm thời gian trước khi trả lời.', [
    'Tránh đối đầu người có quyền, đừng hứa hạn chót gấp.',
    'Cấp trên giao gấp thì hỏi rõ thời hạn, khoan nhận lời ngay.',
    'Tránh đôi co với người quản lý; hạn chót nên xin dư ra một chút.',
    'Bị giục thì trả lời bình tĩnh, chỉ hứa mốc mình làm kịp.',
  ]),
  thapThan('than-thuong-quan', 'Thương Quan', 'nguoi-tren', 'quan-he', 'thường gắn với tài ăn nói và tính thẳng. Góp ý riêng, nói nhẹ thì dễ được nghe hơn.', [
    'Tránh nói lời chê, bình luận gắt trên mạng, phản biện thầy trước đông người.',
    'Muốn góp ý thì nhắn riêng, tránh chê trước mặt người khác.',
    'Gõ xong bình luận gắt thì để đó, lát đọc lại rồi tính.',
    'Khác ý với thầy thì hỏi riêng sau buổi học, tránh tranh luận giữa lớp.',
  ]),
  thapThan('than-kiep-tai', 'Kiếp Tài', 'tien', 'tien', 'thường gắn với chuyện chia sẻ và tranh phần. Khoản nào chung thì ghi ra giấy là đủ yên tâm.', [
    'Tránh cho vay, hùn tiền, chia công không ghi rõ.',
    'Bạn hỏi mượn tiền thì hẹn lại, góp chung thì ghi rõ từng phần.',
    'Tránh góp vốn hay trả hộ khi chưa thống nhất ai chịu bao nhiêu.',
    'Làm chung thì ghi ra ai làm gì, hưởng bao nhiêu; khoan cho mượn tiền.',
  ]),
];

/** Việc hợp thuộc mảng nào, để biết khi nào nó đụng với một điều kiêng. Đi xa không thuộc mảng nào. */
export const VIEC_MANG: Record<Viec, Mang[]> = {
  'mo-hang': ['cong-viec', 'tien'],
  'xin-viec': ['cong-viec'],
  'ky-ket': ['tien', 'nha-o', 'ban-than'],
  'di-xa': [],
};

/** Câu nói rõ ranh giới khi ngày hợp một việc mà lại kiêng điều cùng mảng: việc → mã luật → câu. */
export const RANH_GIOI: Record<Viec, Record<string, string>> = {
  'mo-hang': {
    'tru-thang': 'Mở hàng đã chuẩn bị xong thì được, còn nghỉ chỗ đang làm để theo thì khoan.',
    'tru-gio': 'Mở hàng theo đúng kế hoạch thì được, còn đổi kế hoạch giữa chừng thì khoan.',
    'ky-tu-tuc': 'Mở hàng đã chuẩn bị xong thì được, còn dự án mới nghĩ ra thì khoan.',
    'ky-tai-bach': 'Mở hàng trong số tiền đã tính thì được, còn chi thêm ngoài kế hoạch thì khoan.',
    'than-kiep-tai': 'Tự mở hàng thì được, còn hùn vốn khi chưa ghi rõ phần thì khoan.',
  },
  'xin-viec': {
    'tru-thang': 'Nộp đơn chỗ mới thì được, còn rời chỗ đang làm thì khoan.',
    'tru-gio': 'Nộp đơn xin việc thì được, còn vì việc mới mà đổi hướng khóa luận thì khoan.',
    'ky-tu-tuc': 'Nộp đơn xin việc thì được, còn mở thêm dự án riêng thì khoan.',
  },
  'ky-ket': {
    'ky-tai-bach': 'Ký khoản đã tính trước thì được, còn khoản lớn mới phát sinh thì khoan.',
    'than-kiep-tai': 'Ký giấy ghi rõ phần mỗi người thì được, còn góp tiền bằng lời hứa thì khoan.',
    'ky-dien-trach': 'Ký giấy tờ công việc thì được, còn giấy thuê nhà thì khoan.',
    'ky-menh': 'Ký giấy đã nhờ người đọc cùng thì được, còn tự quyết một mình thì khoan.',
  },
  'di-xa': {},
};
