import { Solar } from 'lunar-typescript';
import { describe, expect, test } from 'vitest';
import { batTu } from '../src/core/battu';
import { CAN, CHI } from '../src/core/day';

const names = (date: string, time: string) => {
  const b = batTu(date, time);
  return [b.year, b.month, b.day, b.hour].map((p) => `${CAN[p.can]} ${CHI[p.chi]}`);
};

describe('bốn trụ', () => {
  test('ngày thường', () => {
    expect(names('2000-01-01', '12:00')).toEqual(['Kỷ Mão', 'Bính Tý', 'Mậu Ngọ', 'Mậu Ngọ']);
  });

  // Lập Xuân 2024: 15:27 ngày 4/2 giờ Việt Nam
  test('trước Lập Xuân vẫn là năm cũ', () => {
    expect(names('2024-02-04', '15:20').slice(0, 2)).toEqual(['Quý Mão', 'Ất Sửu']);
  });
  test('sau Lập Xuân sang năm mới dù chưa đến Tết', () => {
    expect(names('2024-02-04', '15:35').slice(0, 2)).toEqual(['Giáp Thìn', 'Bính Dần']);
  });

  test('từ 23h tính sang trụ ngày hôm sau', () => {
    expect(names('2000-01-01', '23:30')).toEqual(['Kỷ Mão', 'Bính Tý', 'Kỷ Mùi', 'Giáp Tý']);
  });
  test('0h30 cùng giờ Tý với 23h30 hôm trước', () => {
    expect(names('2000-01-02', '00:30')).toEqual(['Kỷ Mão', 'Bính Tý', 'Kỷ Mùi', 'Giáp Tý']);
  });
});

test('tiết khí lúc sinh', () => {
  expect(batTu('2024-02-04', '15:20').tietKhi).toBe('Đại Hàn');
  expect(batTu('2024-02-04', '15:35').tietKhi).toBe('Lập Xuân');
  expect(batTu('2024-06-30', '12:00').tietKhi).toBe('Hạ Chí');
});

test('khớp thư viện độc lập trên mẫu 1930–2030', () => {
  const HAN_CAN = '甲乙丙丁戊己庚辛壬癸';
  const HAN_CHI = '子丑寅卯辰巳午未申酉戌亥';
  const dich = (s: string) => `${CAN[HAN_CAN.indexOf(s[0]!)]} ${CHI[HAN_CHI.indexOf(s[1]!)]}`;
  const eightChar = (ms: number) => {
    const d = new Date(ms);
    const e = Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), 0)
      .getLunar().getEightChar();
    e.setSect(1); // đổi ngày lúc 23h
    return e;
  };
  const HOUR = 3600_000;
  const sai: unknown[] = [];
  let count = 0;
  for (let ms = Date.UTC(1930, 0, 1, 0, 30); ms < Date.UTC(2030, 0, 1); ms += 103 * HOUR) {
    const iso = new Date(ms).toISOString();
    const ours = names(iso.slice(0, 10), iso.slice(11, 16));
    // Thư viện dùng giờ Trung Quốc (+8): năm, tháng so theo cùng thời khắc; ngày, giờ so theo giờ đồng hồ.
    const instant = eightChar(ms + HOUR);
    const clock = eightChar(ms);
    const theirs = [instant.getYear(), instant.getMonth(), clock.getDay(), clock.getTime()].map(dich);
    if (ours.join() !== theirs.join()) sai.push({ iso, ours, theirs });
    count++;
  }
  expect(count).toBeGreaterThan(8000);
  expect(sai).toEqual([]);
});

test('nhật chủ là hành và âm dương của can ngày', () => {
  expect(batTu('2000-01-01', '12:00').nhatChu).toBe('Mậu (Thổ dương)');
  expect(batTu('2000-01-02', '12:00').nhatChu).toBe('Kỷ (Thổ âm)');
});
