// Đọc bảng 12 cung Tử Vi. File này không import gì để script Node chạy thẳng được.

export interface Cung {
  cung: string;
  chi: string;
  sao: string[];
}
export type LaSo = Cung[];

export const TEN_CUNG = ['Mệnh', 'Huynh Đệ', 'Phu Thê', 'Tử Tức', 'Tài Bạch', 'Tật Ách', 'Thiên Di', 'Nô Bộc', 'Quan Lộc', 'Điền Trạch', 'Phúc Đức', 'Phụ Mẫu'];
/** Sao hóa Kỵ theo can Giáp..Quý, Tứ Hóa phái Việt. */
export const HOA_KY = ['Thái Dương', 'Thái Âm', 'Liêm Trinh', 'Cự Môn', 'Thiên Cơ', 'Văn Khúc', 'Thiên Đồng', 'Văn Xương', 'Vũ Khúc', 'Tham Lang'];
/** Những ghi chú nằm chung ô với tên sao trong bảng. */
const KHONG_PHAI_SAO = ['', 'Vô chính diệu', 'Tuần', 'Triệt'];

/** Kiểm tra đủ 12 cung và mỗi sao cần tra nằm ở đúng một cung. */
export function checkLaSo(laSo: LaSo): LaSo {
  if (laSo.length !== 12 || TEN_CUNG.some((t) => !laSo.some((c) => c.cung === t))) throw new Error('Lá số chưa đủ 12 cung.');
  for (const sao of HOA_KY)
    if (laSo.filter((c) => c.sao.includes(sao)).length !== 1) throw new Error(`Lá số phải có sao ${sao} ở đúng một cung.`);
  return laSo;
}

/** Lấy vị trí sao từ bảng Markdown: | Cung | Chi | Chính tinh | Phụ tinh |. */
export function parseLaSo(markdown: string): LaSo {
  const rows = markdown.normalize('NFC').split('\n').filter((l) => l.startsWith('|')).map((l) => l.split('|').slice(1, -1).map((c) => c.replace(/\(.*?\)/g, '').trim()));
  return checkLaSo(
    rows.filter(([cung]) => TEN_CUNG.includes(cung!)).map(([cung, chi, ...sao]) => ({
      cung: cung!,
      chi: chi!,
      sao: sao.join(',').split(/[,.]/).map((s) => s.replace(/Hóa (Lộc|Quyền|Khoa|Kỵ)/, '').trim()).filter((s) => !KHONG_PHAI_SAO.includes(s)),
    })),
  );
}
