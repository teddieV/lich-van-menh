import { Solar } from 'lunar-typescript';
import { describe, expect, test } from 'vitest';
import { daiVan, TANG_CAN, thapThan } from '../src/core/battu-year';
import { CAN, canChiName, CHI } from '../src/core/day';

const HAN_CAN = '甲乙丙丁戊己庚辛壬癸';
const HAN_CHI = '子丑寅卯辰巳午未申酉戌亥';
const THAP_THAN: Record<string, string> = {
  比肩: 'Tỷ Kiên', 劫财: 'Kiếp Tài', 食神: 'Thực Thần', 伤官: 'Thương Quan', 偏财: 'Thiên Tài',
  正财: 'Chính Tài', 七杀: 'Thất Sát', 正官: 'Chính Quan', 偏印: 'Thiên Ấn', 正印: 'Chính Ấn',
};

test('thập thần và tàng can khớp thư viện độc lập', () => {
  const capCan = new Set<string>();
  const chi = new Set<number>();
  for (let i = 0; i < 3000; i++) {
    const d = new Date(Date.UTC(1990, 0, 1 + i));
    const e = Solar.fromYmdHms(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), 12, 0, 0).getLunar().getEightChar();
    const day = HAN_CAN.indexOf(e.getDayGan());
    const month = HAN_CAN.indexOf(e.getMonthGan());
    expect(thapThan(day, month)).toBe(THAP_THAN[e.getMonthShiShenGan()]);
    const z = HAN_CHI.indexOf(e.getDayZhi());
    expect([...TANG_CAN[z]!].sort()).toEqual(e.getDayHideGan().map((g) => HAN_CAN.indexOf(g)).sort());
    capCan.add(`${day}-${month}`);
    chi.add(z);
  }
  expect(capCan.size).toBe(100);
  expect(chi.size).toBe(12);
});

describe('đại vận khớp thư viện độc lập', () => {
  const cases = ['nam', 'nữ'].flatMap((g) => ['1984-03-20', '1990-07-15', '1995-11-02', '2001-01-25'].map((d) => [g as 'nam' | 'nữ', d] as const));
  test.each(cases)('%s sinh %s', (gender, date) => {
    const [y, m, d] = date.split('-').map(Number) as [number, number, number];
    // 12:00 giờ Việt Nam là 13:00 giờ Trung Quốc
    const yun = Solar.fromYmdHms(y, m, d, 13, 0, 0).getLunar().getEightChar().getYun(gender === 'nam' ? 1 : 0, 2);
    const theirs = yun.getDaYun().slice(1, 6);
    const ours = daiVan(date, '12:00', gender).slice(0, 5);
    expect(ours.map((v) => canChiName(v))).toEqual(
      theirs.map((v) => `${CAN[HAN_CAN.indexOf(v.getGanZhi()[0]!)]} ${CHI[HAN_CHI.indexOf(v.getGanZhi()[1]!)]}`),
    );
    const start = Date.parse(`${yun.getStartSolar().toYmd()}T00:00:00Z`);
    expect(Math.abs(Date.parse(`${ours[0]!.start}T00:00:00Z`) - start) / 864e5).toBeLessThan(10);
  });
});
