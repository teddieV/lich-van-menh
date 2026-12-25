import type { DayInfo } from './day';

export interface ReminderLists {
  source: string;
  cat: string[];
  hung: string[];
  chung: string[];
}
export interface Reminder {
  /** Câu gốc. */
  text: string;
  /** Lời nhắc thêm, không thuộc câu gốc. */
  note: string | null;
  source: string;
}

/** Không dùng lại câu đã hiện trong chừng này ngày trước đó. */
const KHONG_LAP = 6;

function parse(line: string, source: string): Reminder {
  const [text, note] = line.split(' — ') as [string, string | undefined];
  if (!note) return { text, note: null, source };
  return { text: `${text}.`, note: note[0]!.toUpperCase() + note.slice(1), source };
}

/** Mỗi ngày một câu cố định theo loại ngày: lấy câu theo số thứ tự ngày, trùng câu gần đây thì lấy câu kế tiếp. */
export function buildReminders(days: DayInfo[], lists: ReminderLists): Map<string, Reminder> {
  const theoLoai: Record<DayInfo['kind'], string[]> = {
    CAT: [...lists.cat, ...lists.chung],
    HUNG: [...lists.hung, ...lists.chung],
    THUONG: [...lists.chung, ...lists.cat, ...lists.hung],
  };
  const chosen: string[] = [];
  days.forEach((d, i) => {
    const list = theoLoai[d.kind];
    const recent = chosen.slice(-KHONG_LAP);
    let k = i % list.length;
    for (let tries = 0; recent.includes(list[k]!) && tries < list.length; tries++) k = (k + 1) % list.length;
    chosen.push(list[k]!);
  });
  return new Map(days.map((d, i) => [d.date, parse(chosen[i]!, lists.source)]));
}
