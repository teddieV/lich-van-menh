// Bản Đồ Sao phương Tây: hoàng đạo nhiệt đới, địa tâm, hệ nhà Placidus. Giờ đầu vào là giờ Việt Nam (+7).
import {
  Body, e_tilt, GeoVector, MakeTime, Rotation_EQJ_ECT, RotateVector, SiderealTime, SphereFromVector,
} from 'astronomy-engine';

const SIGNS = [
  'Bạch Dương', 'Kim Ngưu', 'Song Tử', 'Cự Giải', 'Sư Tử', 'Xử Nữ',
  'Thiên Bình', 'Bọ Cạp', 'Nhân Mã', 'Ma Kết', 'Bảo Bình', 'Song Ngư',
];
const PLANETS: [string, Body][] = [
  ['Mặt Trời', Body.Sun], ['Mặt Trăng', Body.Moon], ['Sao Thủy', Body.Mercury], ['Sao Kim', Body.Venus],
  ['Sao Hỏa', Body.Mars], ['Sao Mộc', Body.Jupiter], ['Sao Thổ', Body.Saturn],
  ['Sao Thiên Vương', Body.Uranus], ['Sao Hải Vương', Body.Neptune], ['Sao Diêm Vương', Body.Pluto],
];

export interface Place {
  lat: number;
  lon: number;
}

export interface Planet {
  name: string;
  /** Hoàng kinh 0..360°. */
  longitude: number;
  /** Nhà 1..12; null khi thiếu nơi sinh. */
  house: number | null;
}

export interface Houses {
  ascendant: number;
  mc: number;
  /** Đỉnh nhà 1..12 (chỉ số 0..11). */
  cusps: number[];
}

export interface Chart {
  planets: Planet[];
  houses: Houses | null;
}

const mod360 = (x: number) => ((x % 360) + 360) % 360;
const rad = (deg: number) => (deg * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const vnTime = (date: string, time: string) => new Date(`${date}T${time}:00+07:00`);

export const signOf = (longitude: number): string => SIGNS[Math.floor(mod360(longitude) / 30)]!;

/** Ví dụ 192.5 → "Thiên Bình 12°30′" (cắt bớt chứ không làm tròn, để không nhảy sang cung sau). */
export function formatLongitude(longitude: number): string {
  const minutes = Math.floor((mod360(longitude) % 30) * 60);
  return `${signOf(longitude)} ${Math.floor(minutes / 60)}°${String(minutes % 60).padStart(2, '0')}′`;
}

/** Hoàng kinh biểu kiến theo xích đạo và hoàng đạo thực của ngày. */
function longitudeOf(body: Body, date: Date): number {
  const time = MakeTime(date);
  return mod360(SphereFromVector(RotateVector(Rotation_EQJ_ECT(time), GeoVector(body, time, true))).lon);
}

/** Đỉnh nhà Placidus. Chỉ dùng cho nơi nằm ngoài hai vùng cực. */
function placidus(date: Date, { lat, lon }: Place): Houses {
  if (Math.abs(lat) >= 66) throw new Error('Hệ nhà Placidus không dùng được ở vùng cực');
  const ramc = mod360(SiderealTime(date) * 15 + lon);
  const eps = rad(e_tilt(MakeTime(date)).tobl);
  const theta = rad(ramc);
  const phi = rad(lat);

  /** Điểm trên hoàng đạo có xích kinh cho trước (độ). */
  const eclipticAt = (ra: number) => mod360(deg(Math.atan2(Math.sin(rad(ra)), Math.cos(rad(ra)) * Math.cos(eps))));
  const mc = eclipticAt(ramc);
  const ascendant = mod360(
    deg(Math.atan2(Math.cos(theta), -(Math.sin(theta) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps)))),
  );

  /** Lặp tìm đỉnh nhà: xích kinh phụ thuộc bán cung ngày, bán cung ngày lại phụ thuộc chính đỉnh nhà. */
  const cusp = (raFromSemiArc: (semiArc: number) => number) => {
    let ra = raFromSemiArc(90);
    for (let i = 0; i < 50; i++) {
      const declination = Math.asin(Math.sin(eps) * Math.sin(rad(eclipticAt(ra))));
      ra = raFromSemiArc(deg(Math.acos(-Math.tan(phi) * Math.tan(declination))));
    }
    return eclipticAt(ra);
  };
  const c11 = cusp((sa) => ramc + sa / 3);
  const c12 = cusp((sa) => ramc + (2 * sa) / 3);
  const c2 = cusp((sa) => ramc + 180 - (2 * (180 - sa)) / 3);
  const c3 = cusp((sa) => ramc + 180 - (180 - sa) / 3);
  const opposite = (x: number) => mod360(x + 180);
  return {
    ascendant,
    mc,
    cusps: [ascendant, c2, c3, opposite(mc), opposite(c11), opposite(c12), opposite(ascendant), opposite(c2), opposite(c3), mc, c11, c12],
  };
}

export const houseOf = (longitude: number, cusps: number[]): number =>
  cusps.findIndex((start, i) => mod360(longitude - start) < mod360(cusps[(i + 1) % 12]! - start)) + 1;

/** Bản đồ sao lúc sinh. Thiếu nơi sinh thì chỉ có vị trí hành tinh. */
export function natalChart(date: string, time: string, place: Place | null): Chart {
  const instant = vnTime(date, time);
  const houses = place ? placidus(instant, place) : null;
  return {
    planets: PLANETS.map(([name, body]) => {
      const longitude = longitudeOf(body, instant);
      return { name, longitude, house: houses ? houseOf(longitude, houses.cusps) : null };
    }),
    houses,
  };
}

export interface MoonTransit {
  /** Cung Mặt Trăng lúc 0h. */
  sign: string;
  /** Lần chuyển cung trong ngày, nếu có (mỗi ngày nhiều nhất một lần). */
  change: { time: string; sign: string } | null;
}

/** Mặt Trăng đi qua cung nào trong một ngày (giờ Việt Nam). */
export function moonTransit(date: string): MoonTransit {
  const start = vnTime(date, '00:00').getTime();
  const signAt = (minute: number) => signOf(longitudeOf(Body.Moon, new Date(start + minute * 60_000)));
  const sign = signAt(0);
  const next = signAt(1440);
  if (next === sign) return { sign, change: null };
  let before = 0;
  let after = 1440;
  while (after - before > 1) {
    const mid = Math.floor((before + after) / 2);
    if (signAt(mid) === sign) before = mid;
    else after = mid;
  }
  // Chuyển đúng 24h thì thuộc về ngày hôm sau.
  if (after === 1440) return { sign, change: null };
  const pad = (n: number) => String(n).padStart(2, '0');
  return { sign, change: { time: `${pad(Math.floor(after / 60))}:${pad(after % 60)}`, sign: next } };
}
