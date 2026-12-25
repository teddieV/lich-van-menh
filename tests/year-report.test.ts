import { describe, expect, test } from 'vitest';
import { buildReport, checkFocusDays, type Claim, type YearSource } from '../src/core/year-report';

const claim = (id: string, over: Partial<Claim> = {}): Claim => ({
  id, theme: 'su-nghiep', claim: 'c', basis: 'b', timing: null, polarity: 'thuan', specificity: 2, ...over,
});
const source = (over: Partial<YearSource> = {}): YearSource => ({
  year: 2027,
  systems: [
    { system: 'Bát Tự', claims: [claim('BT-1'), claim('BT-2', { polarity: 'nghich' })] },
    { system: 'Thần Số Học', claims: [claim('TSH-1', { specificity: 1 }), claim('TSH-2', { specificity: 5 }), claim('TSH-3', { theme: 'hoc-tap' })] },
  ],
  convergences: [{ title: 't', summary: 's', claimIds: ['BT-1', 'TSH-1'] }],
  conflicts: [{ title: 'x', note: 'n', sides: [{ says: 'a', claimIds: ['BT-2'] }, { says: 'b', claimIds: ['TSH-2'] }] }],
  focus: [{ loai: 'day-manh', title: 'f', why: 'w', claimIds: ['BT-1'], months: ['2027-02'], actions: ['làm'] }],
  ...over,
});

describe('ghép báo cáo năm', () => {
  test('hội tụ toàn claim cụ thể ≤ 2 bị đánh dấu chung-chung', () => {
    expect(buildReport(source()).convergences[0]).toMatchObject({
      theme: 'su-nghiep', polarity: 'thuan', systems: ['Bát Tự', 'Thần Số Học'], do_cu_the: 1.5, chungChung: true,
    });
  });
  test('có một claim cụ thể hơn 2 thì không còn chung-chung', () => {
    const r = buildReport(source({ convergences: [{ title: 't', summary: 's', claimIds: ['BT-1', 'TSH-2'] }] }));
    expect(r.convergences[0]).toMatchObject({ do_cu_the: 3.5, chungChung: false });
  });
  test('claim không nằm trong hội tụ hay mâu thuẫn thành claim đơn lẻ', () => {
    expect(buildReport(source()).singletons).toEqual(['TSH-3']);
  });
});

describe('mốc phụ thuộc giờ sinh', () => {
  const s = (claims: Claim[]) => source({ systems: [{ system: 'Bản Đồ Sao', luuY: 'lệch', claims }, ...source().systems] });
  test('nhận định đánh dấu theo giờ sinh thì hệ phải có lưu ý', () => {
    const c = claim('BDS-1', { theoGioSinh: true });
    expect(() => buildReport(s([c]))).not.toThrow();
    expect(() => buildReport(source({ systems: [{ system: 'Bản Đồ Sao', claims: [c] }, ...source().systems] }))).toThrow(/lưu ý/);
  });
  test('có mốc ngày theo cung Mọc, Thiên Đỉnh hoặc nhà mà quên đánh dấu thì báo', () => {
    expect(() => buildReport(s([claim('BDS-1', { basis: 'Sao Thổ tam hợp Thiên Đỉnh, chính xác ngày 6/2' })]))).toThrow(/BDS-1/);
    expect(() => buildReport(s([claim('BDS-1', { basis: 'Sao Mộc trở về vị trí lúc sinh đêm 2/9' })]))).not.toThrow();
    expect(() => buildReport(s([claim('BDS-1', { basis: 'Sao Hải Vương đi trong nhà 1 suốt năm' })]))).not.toThrow();
  });
});

describe('từ chối dữ liệu ghép sai', () => {
  const conv = (claimIds: string[]) => source({ convergences: [{ title: 't', summary: 's', claimIds }] });
  test.each([
    ['hội tụ khác chiều', conv(['BT-2', 'TSH-1']), /cùng chủ đề và chiều/],
    ['hội tụ khác chủ đề', conv(['BT-1', 'TSH-3']), /cùng chủ đề và chiều/],
    ['hội tụ chỉ một hệ', conv(['TSH-1', 'TSH-2']), /ít nhất 2 hệ/],
    ['mã claim không tồn tại', conv(['BT-1', 'TV-9']), /TV-9/],
    ['mã claim trùng', source({ systems: [{ system: 'Bát Tự', claims: [claim('BT-1'), claim('BT-1')] }] }), /trùng/],
    ['quá 12 claim', source({ systems: [{ system: 'Bát Tự', claims: Array.from({ length: 13 }, (_, i) => claim(`BT-${i}`)) }] }), /12/],
    ['thiếu basis', source({ systems: [{ system: 'Bát Tự', claims: [claim('BT-1', { basis: ' ' })] }] }), /basis/],
    ['trọng tâm thiếu loại', source({ focus: [{ title: 'f', why: 'w', claimIds: [], months: [], actions: [] } as never] }), /loại/],
    ['trọng tâm cảnh báo mà gợi ý ngày đại cát', source({ focus: [{ loai: 'canh-bao', title: 'f', why: 'w', claimIds: [], months: [], actions: [], days: [{ date: '2027-10-30', viec: [] }] }] }), /cảnh báo/],
  ])('%s', (_name, src, message) => {
    expect(() => buildReport(src)).toThrow(message);
  });
});

describe('ngày cụ thể trong trọng tâm', () => {
  const lich = [
    { date: '2027-07-02', daiCat: true, viecHop: ['xin-viec', 'di-xa'] },
    { date: '2027-08-03', daiCat: false, viecHop: [] },
  ];
  const withDays = (days: { date: string; viec: string[] }[]) =>
    buildReport(source({ focus: [{ loai: 'day-manh', title: 'f', why: 'w', claimIds: [], months: [], actions: [], days }] })).focus;

  test('ngày đại cát hợp đúng việc thì nhận', () => {
    expect(() => checkFocusDays(withDays([{ date: '2027-07-02', viec: ['xin-viec'] }]), lich)).not.toThrow();
  });
  test.each([
    ['không phải đại cát', { date: '2027-08-03', viec: [] }],
    ['không hợp việc đã ghi', { date: '2027-07-02', viec: ['ky-ket'] }],
    ['không có trong lịch', { date: '2029-01-01', viec: [] }],
  ])('từ chối ngày %s', (_name, day) => {
    expect(() => checkFocusDays(withDays([day]), lich)).toThrow(day.date);
  });
});
