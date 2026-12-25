import type { DayInfo } from './day';

export interface Reminder {
  text: string;
  author: string;
  /** Tác phẩm và vị trí của câu. */
  work: string;
}
export type ReminderLists = Record<'cat' | 'hung' | 'chung', Reminder[]>;

/** Không dùng lại câu đã hiện trong chừng này ngày trước đó. */
const KHONG_LAP = 6;

/** Mỗi ngày một câu cố định theo loại ngày: lấy theo số thứ tự ngày, trùng câu gần đây hay tác giả hôm trước thì lấy câu kế. */
export function buildReminders(days: DayInfo[], lists: ReminderLists): Map<string, Reminder> {
  const theoLoai: Record<DayInfo['kind'], Reminder[]> = {
    CAT: [...lists.cat, ...lists.chung],
    HUNG: [...lists.hung, ...lists.chung],
    THUONG: [...lists.chung, ...lists.cat, ...lists.hung],
  };
  const chosen: Reminder[] = [];
  days.forEach((d, i) => {
    const list = theoLoai[d.kind];
    const recent = chosen.slice(-KHONG_LAP);
    const trung = (r: Reminder) => recent.includes(r) || r.author === recent.at(-1)?.author;
    let k = i % list.length;
    for (let tries = 0; trung(list[k]!) && tries < list.length; tries++) k = (k + 1) % list.length;
    chosen.push(list[k]!);
  });
  return new Map(days.map((d, i) => [d.date, chosen[i]!]));
}
