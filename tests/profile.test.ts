import { describe, expect, test } from 'vitest';
import { HOA_KY, TEN_CUNG } from '../src/core/la-so';
import { parseProfileFile, tuoiOf } from '../src/core/profile';

const file = (birth: object, extra: object = {}) =>
  JSON.stringify({ app: 'lich-van-menh', version: 1, profile: { name: 'Ví Dụ', birth }, ...extra });
const birth = { solar: '1990-07-15', time: '08:20', place: 'Hà Nội', coordinates: { lat: 21.03, lon: 105.85 } };

describe('đọc file hồ sơ', () => {
  test('đủ thông tin', () => {
    expect(parseProfileFile(file(birth))).toEqual({ profile: { name: 'Ví Dụ', birth }, laSo: null, yearReport: null });
  });
  test('thiếu giờ và nơi sinh vẫn dùng được', () => {
    expect(parseProfileFile(file({ solar: '1990-07-15' })).profile.birth).toEqual({ solar: '1990-07-15', time: null, place: null, coordinates: null });
  });
  test.each([
    ['không phải JSON', 'abc', /không đọc được/i],
    ['file JSON khác', '{"a":1}', /không phải file hồ sơ/i],
    ['ngày không tồn tại', file({ ...birth, solar: '1990-02-30' }), /ngày sinh/i],
    ['giờ sai', file({ ...birth, time: '25:00' }), /giờ sinh/i],
    ['tọa độ sai', file({ ...birth, coordinates: { lat: 'x', lon: 1 } }), /tọa độ/i],
    ['tổng quan hỏng', file(birth, { yearReport: { year: 2027 } }), /tổng quan/i],
  ])('từ chối %s', (_name, text, message) => {
    expect(() => parseProfileFile(text)).toThrow(message);
  });
  test('đọc được lá số Tử Vi, thiếu cung hoặc sai dạng thì từ chối', () => {
    const laSo = TEN_CUNG.map((cung, i) => ({ cung, chi: 'Tý', sao: i < HOA_KY.length ? [HOA_KY[i]!] : [] }));
    expect(parseProfileFile(file(birth, { laSo })).laSo).toEqual(laSo);
    for (const hong of [laSo.slice(1), {}, [{ cung: 'Mệnh' }], laSo.map((c) => ({ ...c, sao: 'x' }))])
      expect(() => parseProfileFile(file(birth, { laSo: hong }))).toThrow(/lá số/i);
  });
  test('đọc được tổng quan năm', () => {
    const yearReport = { year: 2027, systems: [], convergences: [], conflicts: [], focus: [] };
    expect(parseProfileFile(file(birth, { yearReport })).yearReport).toMatchObject({ year: 2027, singletons: [] });
  });
});

test('tuổi tính theo năm âm: sinh trước Tết thuộc năm trước', () => {
  expect(tuoiOf('1990-01-15')).toEqual({ can: 5, chi: 5 }); // Kỷ Tỵ, Tết Canh Ngọ là 27/1/1990
});
