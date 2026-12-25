import loiNhac from '../data/loi-nhac.json';
import { dayInfo, type CanChi, type DayInfo } from './core/day';
import { buildReminders, type Reminder } from './core/reminder';
import { FIRST, shiftDate } from './route';

export interface Calendar {
  tuoi: CanChi | null;
  days: DayInfo[];
  byDate: Map<string, DayInfo>;
  reminders: Map<string, Reminder>;
}

/** Tính cả cuốn lịch cho một tuổi. */
export function buildCalendar(tuoi: CanChi | null): Calendar {
  const days: DayInfo[] = [];
  for (let date: string | null = FIRST; date; date = shiftDate(date, 1)) days.push(dayInfo(date, tuoi));
  return { tuoi, days, byDate: new Map(days.map((d) => [d.date, d])), reminders: buildReminders(days, loiNhac) };
}
