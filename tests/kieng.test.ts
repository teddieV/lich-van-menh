import { describe, expect, test } from 'vitest';
import { buildCalendar } from '../src/calendar';
import { kiengOf, ranhGioi, type KiengNgay, type Menh } from '../src/core/kieng';
import { parseLaSo } from '../src/core/la-so';
import { batTu } from '../src/core/battu';
import { dayInfo, type Viec } from '../src/core/day';
import { tuoiOf } from '../src/core/profile';
import { HOA_KY, LUAT, RANH_GIOI, VIEC_MANG } from '../src/rules/kieng';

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
const ids = (date: string, menh: Menh, t = tuoi) => kiengOf(dayInfo(date, t), menh).chinh.map((k) => k.nguon.map((n) => n.id));

const CAM = /chắc chắn|nhất định|tai họa|tai nạn|bệnh|sức khỏe|undefined|null/i;
const moiDieu = (k: KiengNgay) => [...k.chinh, ...k.nhe];
const nhe = (date: string, menh: Menh) => kiengOf(dayInfo(date, tuoi), menh).nhe.map((k) => k.nguon[0]!.id);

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
    for (const l of LUAT) {
      expect(l.cau.length, l.id).toBeGreaterThanOrEqual(3);
      for (const c of l.cau) expect(c, l.id).toMatch(/^\p{Lu}.*\.$/su);
    }
    const tatCa = LUAT.flatMap((l) => l.cau);
    expect(new Set(tatCa).size).toBe(tatCa.length);
  });
  test('Hóa Kỵ theo phái Việt, đủ 10 can', () => {
    expect(HOA_KY).toEqual(['Thái Dương', 'Thái Âm', 'Liêm Trinh', 'Cự Môn', 'Thiên Cơ', 'Văn Khúc', 'Thiên Đồng', 'Văn Xương', 'Vũ Khúc', 'Tham Lang']);
  });
  test('không dọa, không hứa chắc, không khuyên chuyện sức khỏe', () => {
    expect(LUAT.flatMap((l) => l.cau).join(' ')).not.toMatch(CAM);
    for (const [date, k] of cal.kieng)
      for (const x of moiDieu(k))
        expect([x.cau, ...x.nguon.flatMap((n) => [n.lyDo, n.giaiThich])].join(' '), date).not.toMatch(CAM);
  });
});

describe('đổi lá số thì điều kiêng đổi theo', () => {
  test('cùng ngày can Đinh, Cự Môn ở cung nào thì kiêng theo cung đó', () => {
    // 27/7/2027 là Đinh Mùi: không xung trụ nào.
    const doi = laSo.map((c) => ({ ...c, sao: c.sao.filter((s) => s !== 'Cự Môn').concat(c.cung === 'Điền Trạch' ? 'Cự Môn' : []) }));
    expect(nhe('2027-07-27', { laSo, batTu: null })).toEqual(['ky-menh']);
    expect(ids('2027-07-27', { laSo: doi, batTu: null })).toEqual([]);
    expect(nhe('2027-07-27', { laSo: doi, batTu: null })).toEqual(['ky-dien-trach']);
  });
  test('cung chưa có câu thì không bịa thêm', () => {
    // 4/7/2027 là Giáp Thân: Thái Dương ở Thiên Di trong lá số mẫu.
    expect(kiengOf(dayInfo('2027-07-04', tuoi), { laSo, batTu: null })).toMatchObject({ chinh: [], nhe: [] });
  });
  test('chưa có lá số, chưa có giờ sinh thì chỉ còn nguồn Lịch', () => {
    for (const k of buildCalendar(tuoi).kieng.values()) expect(moiDieu(k).flatMap((x) => x.nguon.map((n) => n.nhan)).every((n) => n === 'Lịch')).toBe(true);
    for (const k of buildCalendar(null).kieng.values()) expect(moiDieu(k)).toEqual([]);
  });
});

describe('xếp và lọc', () => {
  const thuTu = ['xung-nang', 'xung-tuoi', 'ky-menh', 'tru', 'ky', 'than'];
  const bac = (id: string) => thuTu.indexOf(thuTu.includes(id) ? id : id.split('-')[0]!);
  test('tối đa 3 điều, đúng thứ tự ưu tiên', () => {
    for (const [date, { chinh: list }] of cal.kieng) {
      expect(list.length, date).toBeLessThanOrEqual(3);
      const b = list.map((k) => bac(k.nguon[0]!.id));
      expect(b, date).toEqual([...b].sort((x, y) => x - y));
    }
  });
  test('trùng ý thì gộp và giữ cả hai nguồn', () => {
    // Tỵ xung Hợi (trụ ngày) cùng lúc Quý làm Tham Lang vào Phu Thê: đều là chuyện tình cảm. 13/7/2027 là Quý Tỵ.
    const tham = laSo.map((c) => ({ ...c, sao: c.sao.filter((s) => s !== 'Tham Lang').concat(c.cung === 'Phu Thê' ? 'Tham Lang' : []) }));
    const hoi = { ...mau.batTu!, month: { can: 0, chi: 0 }, day: { can: 1, chi: 11 }, hour: { can: 0, chi: 0 } };
    const { chinh: [k, ...rest], nhe: con } = kiengOf(dayInfo('2027-07-13', tuoi), { laSo: tham, batTu: hoi });
    expect(rest).toEqual([]);
    expect(con).toEqual([]);
    expect(k!.nguon.map((n) => [n.id, n.nhan])).toEqual([['tru-ngay', 'Bát Tự'], ['ky-phu-the', 'Tử Vi']]);
  });
});

describe('hai mức', () => {
  const datSao = (sao: string, cung: string) => laSo.map((c) => ({ ...c, sao: c.sao.filter((s) => s !== sao).concat(c.cung === cung ? sao : []) }));
  // Nhật chủ Tân, không trụ nào bị xung vào các ngày thử bên dưới.
  const tan = { ...mau.batTu!, month: { can: 0, chi: 0 }, day: { can: 7, chi: 0 }, hour: { can: 0, chi: 0 } };

  test('Kỵ ở cung khác lên kiêng chính khi trùng mảng với nguồn khác', () => {
    // 7/7/2027 là Đinh Hợi: Cự Môn vào Huynh Đệ và Thất Sát đều là quan hệ người.
    const menh = { laSo: datSao('Cự Môn', 'Huynh Đệ'), batTu: tan };
    expect(ids('2027-07-07', menh)).toEqual([['ky-huynh-de'], ['than-that-sat']]);
    expect(nhe('2027-07-07', menh)).toEqual([]);
  });
  test('khác mảng thì chỉ là lưu ý nhẹ', () => {
    // 10/7/2027 là Canh Dần: Thiên Đồng vào Huynh Đệ là quan hệ người, Kiếp Tài là tiền.
    const menh = { laSo: datSao('Thiên Đồng', 'Huynh Đệ'), batTu: tan };
    expect(ids('2027-07-10', menh)).toEqual([]);
    expect(nhe('2027-07-10', menh)).toEqual(['ky-huynh-de', 'than-kiep-tai']);
  });
  test('Kỵ vào Mệnh đứng một mình là lưu ý nhẹ, trùng ngày xung tuổi thì lên kiêng chính', () => {
    const co = cal.days.filter((d) => moiDieu(cal.kieng.get(d.date)!).some((x) => x.nguon.some((n) => n.id === 'ky-menh')));
    expect(co.length).toBeGreaterThan(20);
    for (const d of co) expect(cal.kieng.get(d.date)!.nhe.some((x) => x.nguon[0]!.id === 'ky-menh'), d.date).toBe(d.kind !== 'HUNG');
  });
  test('trụ giờ đứng một mình là lưu ý nhẹ, trụ tháng và trụ ngày luôn là kiêng chính', () => {
    const chi = (month: number, day: number, hour: number): Menh => ({ laSo: null, batTu: { ...tan, month: { can: 0, chi: month }, day: { can: 7, chi: day }, hour: { can: 0, chi: hour } } });
    // 14/7/2027 là Giáp Ngọ, xung Tý.
    expect(ids('2027-07-14', chi(0, 1, 1))).toEqual([['tru-thang']]);
    expect(ids('2027-07-14', chi(1, 0, 1))).toEqual([['tru-ngay']]);
    expect(ids('2027-07-14', chi(1, 1, 0))).toEqual([]);
    expect(nhe('2027-07-14', chi(1, 1, 0))).toEqual(['tru-gio']);
  });
  test('kiêng chung ghi riêng, có cả khi chưa có hồ sơ', () => {
    const chung = buildCalendar(null);
    for (const d of chung.days) {
      const dong = chung.kieng.get(d.date)!.chung;
      expect(dong?.includes('Tam Nương') ?? false, d.date).toBe(d.tamNuong);
      expect(dong?.includes('Nguyệt Kỵ') ?? false, d.date).toBe(d.nguyetKy);
    }
  });
});

test('không câu nào lặp lại trong 20 ngày, mở lại vẫn ra đúng câu đó', () => {
  expect(buildCalendar(tuoi, mau).kieng).toEqual(cal.kieng);
  const lanCuoi = new Map<string, number>();
  cal.days.forEach((d, i) => {
    for (const { cau } of moiDieu(cal.kieng.get(d.date)!)) {
      expect(i - (lanCuoi.get(cau) ?? -99), `${d.date} ${cau}`).toBeGreaterThanOrEqual(20);
      lanCuoi.set(cau, i);
    }
  });
});

describe('câu ranh giới khi việc hợp và điều kiêng cùng mảng', () => {
  const thang = { laSo: null, batTu: { ...mau.batTu!, month: { can: 0, chi: 9 }, day: { can: 7, chi: 1 }, hour: { can: 0, chi: 1 } } };
  const cua = (date: string) => {
    const d = dayInfo(date, { can: 9, chi: 7 });
    return ranhGioi(d, kiengOf(d, thang));
  };
  test('hợp xin việc mà Mão xung Dậu ở trụ tháng', () => {
    // Ngày này hợp cả mở hàng, nhưng một điều kiêng chỉ cần một câu.
    expect(cua('2027-07-23')).toEqual(['Nộp đơn chỗ mới thì được, còn rời chỗ đang làm thì khoan.']);
  });
  test('điều kiêng chỉ là lưu ý nhẹ thì vẫn có câu', () => {
    const d = cal.days.find((x) => x.viecHop.includes('ky-ket') && cal.kieng.get(x.date)!.nhe.some((k) => k.nguon[0]!.id === 'ky-menh'))!;
    expect(ranhGioi(d, cal.kieng.get(d.date)!)).toContain(RANH_GIOI['ky-ket']['ky-menh']);
  });
  test('không có việc hợp, hoặc khác mảng, thì không thêm gì', () => {
    expect(cua('2027-07-08')).toEqual([]);
    expect(cua('2027-07-07')).toEqual([]);
  });
  test('cặp việc và luật nào cùng mảng cũng có câu', () => {
    for (const [viec, mang] of Object.entries(VIEC_MANG))
      for (const l of LUAT.filter((x) => x.nhan !== 'Lịch')) {
        const cau = RANH_GIOI[viec as Viec][l.id];
        if (mang.includes(l.mang)) expect(cau, `${viec} ${l.id}`).toMatch(/ thì được, còn .+ thì khoan\.$/);
        else expect(cau, `${viec} ${l.id}`).toBeUndefined();
      }
  });
});
