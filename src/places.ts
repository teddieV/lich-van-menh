import type { Place } from './core/astro';

/** Tọa độ trung tâm một số thành phố, để chọn nơi sinh. */
export const PLACES: Record<string, Place> = {
  'Hà Nội': { lat: 21.03, lon: 105.85 },
  'Hải Phòng': { lat: 20.86, lon: 106.68 },
  'Huế': { lat: 16.46, lon: 107.59 },
  'Đà Nẵng': { lat: 16.05, lon: 108.21 },
  'Quy Nhơn': { lat: 13.78, lon: 109.22 },
  'Pleiku': { lat: 13.98, lon: 108.0 },
  'Buôn Ma Thuột': { lat: 12.67, lon: 108.04 },
  'Nha Trang': { lat: 12.24, lon: 109.19 },
  'TP. Hồ Chí Minh': { lat: 10.78, lon: 106.7 },
  'Cần Thơ': { lat: 10.03, lon: 105.78 },
};
