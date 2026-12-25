// Thần số học Pythagoras, tính từ ngày sinh dương lịch.
import { parseIso } from './amlich';

const MASTER = [11, 22, 33];

const digitSum = (n: number): number => [...String(n)].reduce((sum, c) => sum + Number(c), 0);

/** Rút về 1..9. */
function reduce(n: number): number {
  while (n > 9) n = digitSum(n);
  return n;
}

/** Số chủ đạo: cộng mọi chữ số của ngày sinh, rút gọn nhưng giữ 11, 22, 33. */
export function lifePath(birth: string): number {
  const { day, month, year } = parseIso(birth);
  let n = digitSum(day) + digitSum(month) + digitSum(year);
  while (n > 9 && !MASTER.includes(n)) n = digitSum(n);
  return n;
}

export interface PersonalNumbers {
  year: number;
  month: number;
  day: number;
}

/** Năm, tháng, ngày cá nhân (1..9). Năm cá nhân đổi vào 1/1 dương lịch. */
export function personalNumbers(birth: string, date: string): PersonalNumbers {
  const b = parseIso(birth);
  const d = parseIso(date);
  const year = reduce(reduce(b.day) + reduce(b.month) + reduce(d.year));
  const month = reduce(year + d.month);
  return { year, month, day: reduce(month + d.day) };
}
