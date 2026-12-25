import { describe, expect, test } from 'vitest';
import { buildCalendar } from '../src/calendar';
import { kiengOf, type Menh } from '../src/core/kieng';
import { parseLaSo } from '../src/core/la-so';
import { batTu } from '../src/core/battu';
import { dayInfo } from '../src/core/day';
import { tuoiOf } from '../src/core/profile';
import { HOA_KY, LUAT } from '../src/rules/kieng';

// Lá số bịa để chạy được trên GitHub; lá số thật chỉ nằm trên máy chủ app.
const MAU = `
| Cung | Chi | Chính tinh | Phụ tinh đáng chú ý |
|---|---|---|---|
| Mệnh | Tý | Cự Môn (V) Hóa Lộc | Văn Khúc, Hữu Bật. Triệt |
| Huynh Đệ | Hợi | Thiên Tướng (M) | Đà La |
| Phu Thê | Tuất | Thiên Cơ (H), Thiên Lương (M) | Hỏa Tinh |
| Tử Tức | Dậu | Tử Vi (M) | Văn Xương |
| Tài Bạch | Thân | Vô chính diệu | Tuần |
| Tật Ách | Mùi | Vũ Khúc (M) | Thiên Y |
| Thiên Di | Ngọ | Thái Dương (V) | Linh Tinh |
| Nô Bộc | Tỵ | Thất Sát (H) | Thiên Mã |
| Quan Lộc (Thân cư) | Thìn | Thiên Đồng (H) | Hoa Cái |
| Điền Trạch | Mão | Thái Âm (M) | Hồng Loan |
| Phúc Đức | Dần | Liêm Trinh (V) | Cô Thần |
| Phụ Mẫu | Sửu | Tham Lang (H) Hóa Kỵ | Kình Dương |
`;
const laSo = parseLaSo(MAU);
const SINH = { solar: '1990-07-15', time: '08:20' };
const mau: Menh = { laSo, batTu: batTu(SINH.solar, SINH.time) };
const tuoi = tuoiOf(SINH.solar);
const cal = buildCalendar(tuoi, mau);
const ids = (date: string, menh: Menh, t = tuoi) => kiengOf(dayInfo(date, t), menh).map((k) => k.nguon.map((n) => n.id));

describe('đọc lá số', () => {
  test('lấy đúng cung, chi và tên sao, bỏ độ sáng và chú thích', () => {
    expect(laSo).toHaveLength(12);
    expect(laSo[0]).toEqual({ cung: 'Mệnh', chi: 'Tý', sao: ['Cự Môn', 'Văn Khúc', 'Hữu Bật'] });
    expect(laSo.find((c) => c.cung === 'Quan Lộc')!.sao).toEqual(['Thiên Đồng', 'Hoa Cái']);
    expect(laSo.find((c) => c.cung === 'Tài Bạch')!.sao).toEqual([]);
  });
  test('thiếu cung hoặc thiếu sao cần tra thì báo lỗi', () => {
    expect(() => parseLaSo(MAU.replace(/\| Phụ Mẫu.*\n/, ''))).toThrow(/12 cung/);
    expect(() => parseLaSo(MAU.replace('Văn Xương', 'Tam Thai'))).toThrow(/Văn Xương/);
  });
});

describe('bảng luật', () => {
  test('mỗi luật có mã riêng, câu và lý do', () => {
    expect(new Set(LUAT.map((l) => l.id)).size).toBe(LUAT.length);
    for (const l of LUAT) expect(l.cau, l.id).toMatch(/^\p{Lu}.*\.$/su);
  });
  test('Hóa Kỵ theo phái Việt, đủ 10 can', () => {
    expect(HOA_KY).toEqual(['Thái Dương', 'Thái Âm', 'Liêm Trinh', 'Cự Môn', 'Thiên Cơ', 'Văn Khúc', 'Thiên Đồng', 'Văn Xương', 'Vũ Khúc', 'Tham Lang']);
  });
  test('không dọa, không hứa chắc, không khuyên chuyện sức khỏe', () => {
    for (const date of cal.byDate.keys())
      for (const k of cal.kieng.get(date)!)
        expect([k.cau, ...k.nguon.flatMap((n) => [n.lyDo, n.giaiThich])].join(' '), date).not.toMatch(/chắc chắn|nhất định|tai họa|tai nạn|bệnh|sức khỏe|undefined|null/i);
  });
});

describe('đổi lá số thì điều kiêng đổi theo', () => {
  test('cùng ngày can Đinh, Cự Môn ở cung nào thì kiêng theo cung đó', () => {
    // 27/7/2027 là Đinh Mùi: không xung trụ nào.
    const doi = laSo.map((c) => ({ ...c, sao: c.sao.filter((s) => s !== 'Cự Môn').concat(c.cung === 'Điền Trạch' ? 'Cự Môn' : []) }));
    expect(ids('2027-07-27', { laSo, batTu: null })).toEqual([['ky-menh']]);
    expect(ids('2027-07-27', { laSo: doi, batTu: null })).toEqual([['ky-dien-trach']]);
  });
  test('cung chưa có câu thì không bịa thêm', () => {
    // 4/7/2027 là Giáp Thân: Thái Dương ở Thiên Di trong lá số mẫu.
    expect(ids('2027-07-04', { laSo, batTu: null })).toEqual([]);
  });
  test('chưa có lá số, chưa có giờ sinh thì chỉ còn nguồn Lịch', () => {
    for (const k of buildCalendar(tuoi).kieng.values()) expect(k.flatMap((x) => x.nguon.map((n) => n.nhan)).every((n) => n === 'Lịch')).toBe(true);
    for (const k of buildCalendar(null).kieng.values()) expect(k).toEqual([]);
  });
});

describe('xếp và lọc', () => {
  const thuTu = ['xung-nang', 'xung-tuoi', 'ky-menh', 'tru', 'ky', 'than'];
  const bac = (id: string) => thuTu.indexOf(thuTu.includes(id) ? id : id.split('-')[0]!);
  test('tối đa 3 điều, đúng thứ tự ưu tiên', () => {
    for (const [date, list] of cal.kieng) {
      expect(list.length, date).toBeLessThanOrEqual(3);
      const b = list.map((k) => bac(k.nguon[0]!.id));
      expect(b, date).toEqual([...b].sort((x, y) => x - y));
    }
  });
  test('trùng ý thì gộp và giữ cả hai nguồn', () => {
    // Tỵ xung Hợi (trụ ngày) cùng lúc Quý làm Tham Lang vào Phu Thê: đều là chuyện tình cảm. 13/7/2027 là Quý Tỵ.
    const tham = laSo.map((c) => ({ ...c, sao: c.sao.filter((s) => s !== 'Tham Lang').concat(c.cung === 'Phu Thê' ? 'Tham Lang' : []) }));
    const hoi = { ...mau.batTu!, month: { can: 0, chi: 0 }, day: { can: 1, chi: 11 }, hour: { can: 0, chi: 0 } };
    const [k, ...rest] = kiengOf(dayInfo('2027-07-13', tuoi), { laSo: tham, batTu: hoi });
    expect(rest).toEqual([]);
    expect(k!.nguon.map((n) => [n.id, n.nhan])).toEqual([['tru-ngay', 'Bát Tự'], ['ky-phu-the', 'Tử Vi']]);
  });
});
