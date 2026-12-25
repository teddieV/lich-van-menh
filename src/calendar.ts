import loiNhac from '../data/loi-nhac.json';
import { dayInfo, type CanChi, type DayInfo } from './core/day';
import { kiengOf, type Kieng, type Menh } from './core/kieng';
import { buildReminders, type Reminder } from './core/reminder';
import { FIRST, shiftDate } from './route';

export interface Calendar {
  tuoi: CanChi | null;
  days: DayInfo[];
  byDate: Map<string, DayInfo>;
  reminders: Map<string, Reminder>;
  /** Điều kiêng riêng của từng ngày. */
  kieng: Map<string, Kieng[]>;
  /** Vì sao điều kiêng chưa đủ nguồn: chưa có lá số Tử Vi, chưa có giờ sinh. */
  thieu: { laSo: boolean; gioSinh: boolean };
}

/** Tính cả cuốn lịch cho một người. */
export function buildCalendar(tuoi: CanChi | null, menh: Menh = { laSo: null, batTu: null }): Calendar {
  const days: DayInfo[] = [];
  for (let date: string | null = FIRST; date; date = shiftDate(date, 1)) days.push(dayInfo(date, tuoi));
  return {
    tuoi,
    days,
    byDate: new Map(days.map((d) => [d.date, d])),
    reminders: buildReminders(days, loiNhac),
    kieng: new Map(days.map((d) => [d.date, kiengOf(d, menh)])),
    thieu: { laSo: !menh.laSo, gioSinh: !menh.batTu },
  };
}
