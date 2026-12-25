// Phần Bát Tự dùng để xét năm: thập thần, tàng can, đại vận.
import { SearchSunLongitude, SunPosition } from 'astronomy-engine';
import { batTu } from './battu';
import type { CanChi } from './day';

/** Can ẩn trong mỗi chi Tý..Hợi, can chính đứng đầu. */
export const TANG_CAN = [[9], [5, 9, 7], [0, 2, 4], [1], [4, 1, 9], [2, 6, 4], [3, 5], [5, 3, 1], [6, 8, 4], [7], [4, 7, 3], [8, 0]];

/** [cùng âm dương, khác âm dương] theo quan hệ hành: đồng, ta sinh, ta khắc, khắc ta, sinh ta. */
const THAP_THAN = [
  ['Tỷ Kiên', 'Kiếp Tài'],
  ['Thực Thần', 'Thương Quan'],
  ['Thiên Tài', 'Chính Tài'],
  ['Thất Sát', 'Chính Quan'],
  ['Thiên Ấn', 'Chính Ấn'],
] as const;

/** Thập thần của một can so với can ngày (nhật chủ). */
export function thapThan(dayCan: number, otherCan: number): string {
  const quanHe = (Math.floor(otherCan / 2) - Math.floor(dayCan / 2) + 5) % 5;
  return THAP_THAN[quanHe]![(dayCan + otherCan) % 2]!;
}

export interface DaiVan extends CanChi {
  /** Ngày bắt đầu (gần đúng), dạng YYYY-MM-DD. */
  start: string;
}

const DAY = 86_400_000;

/** Chín đại vận, mỗi vận 10 năm. Khởi vận: 3 ngày tính từ tiết gần nhất ứng với 1 năm. */
export function daiVan(date: string, time: string, gender: 'nam' | 'nữ'): DaiVan[] {
  const birth = new Date(`${date}T${time}:00+07:00`);
  const { year, month } = batTu(date, time);
  const thuan = (year.can % 2 === 0) === (gender === 'nam');
  // Tiết mở đầu tháng nằm ở hoàng kinh 15°, 45°, 75°...
  const tietTruoc = Math.floor((SunPosition(birth).elon - 15) / 30) * 30 + 15;
  const tiet = thuan
    ? SearchSunLongitude((tietTruoc + 390) % 360, birth, 40)
    : SearchSunLongitude((tietTruoc + 360) % 360, new Date(birth.getTime() - 35 * DAY), 40);
  if (!tiet) throw new Error('Không tìm được tiết khí gần ngày sinh');
  const years = Math.abs(tiet.date.getTime() - birth.getTime()) / DAY / 3;
  const first = new Date(birth.getTime() + years * 365.2425 * DAY + 7 * 3_600_000).toISOString().slice(0, 10);
  const step = thuan ? 1 : -1;
  return Array.from({ length: 9 }, (_, i) => ({
    can: (month.can + step * (i + 1) + 20) % 10,
    chi: (month.chi + step * (i + 1) + 24) % 12,
    start: `${Number(first.slice(0, 4)) + i * 10}${first.slice(4)}`,
  }));
}
