import { solarToLunar } from './amlich';
import type { Place } from './astro';
import { yearCanChi, type CanChi } from './day';
import { checkLaSo, type LaSo } from './la-so';
import { buildReport, type YearReport } from './year-report';

export interface Birth {
  solar: string;
  time: string | null;
  place: string | null;
  coordinates: Place | null;
}
export interface Profile {
  name: string;
  birth: Birth;
}
export interface ProfileFile {
  profile: Profile;
  /** 12 cung Tử Vi; file tạo trước khi có mục Kiêng thì chưa có phần này. */
  laSo: LaSo | null;
  yearReport: YearReport | null;
}

export const tuoiOf = (solar: string): CanChi => yearCanChi(solarToLunar(solar).year);

export function isRealDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const ms = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(value);
}

/** Đọc và kiểm tra file hồ sơ (tạo bằng `npm run profile:pack`). */
export function parseProfileFile(text: string): ProfileFile {
  let data: any;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Không đọc được file này. Hãy chọn file ho-so-app.json.');
  }
  if (data?.app !== 'lich-van-menh' || !data.profile?.birth) throw new Error('Đây không phải file hồ sơ của app. Hãy chọn file ho-so-app.json.');

  const { solar, time = null, place = null, coordinates = null } = data.profile.birth;
  if (!isRealDate(solar)) throw new Error('Ngày sinh trong file không hợp lệ (cần dạng 1990-07-15).');
  if (time !== null && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('Giờ sinh trong file không hợp lệ (cần dạng 08:20).');
  if (coordinates !== null && !(Math.abs(coordinates.lat) < 66 && Math.abs(coordinates.lon) <= 180))
    throw new Error('Tọa độ nơi sinh trong file không hợp lệ.');

  let laSo: LaSo | null = null;
  if (data.laSo) {
    try {
      laSo = checkLaSo(data.laSo.map((c: any) => {
        if (typeof c.chi !== 'string' || !Array.isArray(c.sao)) throw new Error();
        return { cung: String(c.cung), chi: c.chi, sao: c.sao.map(String) };
      }));
    } catch {
      throw new Error('Phần lá số Tử Vi trong file bị hỏng. Hãy tạo lại file hồ sơ.');
    }
  }
  let yearReport: YearReport | null = null;
  if (data.yearReport) {
    try {
      yearReport = buildReport(data.yearReport);
    } catch {
      throw new Error('Phần Tổng quan năm trong file bị hỏng. Hãy tạo lại file hồ sơ.');
    }
  }
  return {
    profile: {
      name: String(data.profile.name ?? ''),
      birth: { solar, time, place, coordinates: coordinates && { lat: coordinates.lat, lon: coordinates.lon } },
    },
    laSo,
    yearReport,
  };
}
