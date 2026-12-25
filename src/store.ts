import { parseProfileFile, type ProfileFile } from './core/profile';

const KEY = 'lich-van-menh.ho-so';

/** Hồ sơ chỉ nằm trên máy này. File hỏng hoặc trình duyệt chặn lưu trữ thì coi như chưa có. */
export function loadProfile(): ProfileFile | null {
  try {
    const text = localStorage.getItem(KEY);
    return text ? parseProfileFile(text) : null;
  } catch {
    return null;
  }
}

export function saveProfile(file: ProfileFile): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ app: 'lich-van-menh', version: 1, ...file }));
  } catch {
    throw new Error('Trình duyệt không cho lưu trên máy này. Hãy tắt chế độ ẩn danh rồi thử lại.');
  }
}

export const clearProfile = () => localStorage.removeItem(KEY);
