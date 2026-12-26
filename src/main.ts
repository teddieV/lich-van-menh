import './fonts.css';
import './style.css';
import { buildCalendar } from './calendar';
import { batTu } from './core/battu';
import { tuoiOf } from './core/profile';
import { parseRoute } from './route';
import { loadProfile } from './store';
import { dayScreen } from './ui/day';
import { exportScreen } from './ui/export';
import { monthScreen } from './ui/month';
import { overviewScreen } from './ui/overview';
import { profileScreen } from './ui/profile';
import { yearScreen } from './ui/year';

let profile = loadProfile();
const calendarOf = () => {
  if (!profile) return buildCalendar(null);
  const { solar, time } = profile.profile.birth;
  return buildCalendar(tuoiOf(solar), { laSo: profile.laSo, batTu: time ? batTu(solar, time) : null });
};
let calendar = calendarOf();
let lastPath = '';

/** Hôm nay theo giờ Việt Nam; có thể nằm ngoài lịch. */
const today = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
let shownOn = '';

function render(): void {
  shownOn = today();
  const route = parseRoute(location.hash, today());
  const key = (document.activeElement as HTMLElement | null)?.dataset.key;
  const screen =
    route.screen === 'thang' ? monthScreen(route.month, route.viec, calendar, today())
    : route.screen === 'nam' ? yearScreen(calendar, profile?.yearReport?.tieuHan ?? null, today())
    : route.screen === 'tong-quan' ? overviewScreen(profile?.yearReport ?? null, today())
    : route.screen === 'xuat' ? exportScreen(route.loai, calendar, today())
    : route.screen === 'ho-so' ? profileScreen(profile, profileChanged, today())
    : dayScreen(route.date, calendar, today(), route.lac);
  document.body.replaceChildren(screen);
  // Thanh trạng thái của điện thoại nối liền màu với mép trên của màn.
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(screen).getPropertyValue('--mep-tren').trim() || '#f2e8d3');
  // Dựng lại màn thì mất tiêu điểm bàn phím: trả về đúng nút vừa bấm.
  if (key) screen.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
  const path = location.hash.split('?')[0]!;
  if (path !== lastPath) scrollTo(0, (history.state as { y?: number } | null)?.y ?? 0);
  lastPath = path;
}

function profileChanged(): void {
  profile = loadProfile();
  calendar = calendarOf();
  // Xin trình duyệt đừng tự xóa hồ sơ khi máy sắp hết bộ nhớ.
  if (profile) void navigator.storage?.persist?.();
  render();
  scrollTo(0, 0);
}

let start: { x: number; y: number } | null = null;
addEventListener('touchstart', (e) => {
  const t = e.touches[0]!;
  start = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
}, { passive: true });
addEventListener('touchend', (e) => {
  if (!start) return;
  const t = e.changedTouches[0]!;
  const dx = t.clientX - start.x;
  const dy = t.clientY - start.y;
  start = null;
  if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
  document.querySelector<HTMLElement>(`a[data-nav="${dx > 0 ? 'prev' : 'next'}"]`)?.click();
}, { passive: true });

// Bấm sang màn khác thì nhớ chỗ đang đọc, để nút quay lại trả về đúng chỗ đó.
history.scrollRestoration = 'manual';
addEventListener('click', (e) => {
  if ((e.target as Element).closest?.('a[href^="#"]')) history.replaceState({ y: scrollY }, '');
}, { capture: true });
addEventListener('hashchange', render);
// App để nền qua nửa đêm rồi mở lại: vẽ lại để "hôm nay" đúng ngày mới.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && today() !== shownOn && !location.hash.startsWith('#/ho-so')) render();
});
render();
if (import.meta.env.PROD && 'serviceWorker' in navigator) void navigator.serviceWorker.register('./sw.js').catch(console.error);
