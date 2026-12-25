import { solarToLunar } from './core/amlich';
import { formatLongitude, moonTransit, natalChart } from './core/astro';
import { batTu } from './core/battu';
import loiNhac from '../data/loi-nhac.json';
import { canChiName, dayInfo, yearCanChi, type DayInfo } from './core/day';
import { lifePath, personalNumbers } from './core/numerology';
import { buildReminders } from './core/reminder';
import { PLACES } from './places';

const dateInput = document.querySelector<HTMLInputElement>('#date')!;
const birthInput = document.querySelector<HTMLInputElement>('#birth')!;
const timeInput = document.querySelector<HTMLInputElement>('#time')!;
const placeInput = document.querySelector<HTMLSelectElement>('#place')!;
const result = document.querySelector<HTMLElement>('#result')!;

const VIEC = { 'mo-hang': 'Mở hàng', 'xin-viec': 'Xin việc', 'ky-ket': 'Ký kết', 'di-xa': 'Đi xa' };
const DATES = Array.from({ length: 390 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

function title(d: DayInfo, coTuoi: boolean): string {
  if (!coTuoi) return 'Nhập ngày sinh để xem ngày hợp hay xung tuổi';
  if (d.daiCat) return `Đại cát (${d.level})`;
  if (d.kind === 'CAT') return `Ngày tốt (${d.level})`;
  if (d.kind === 'HUNG') return d.level === 'nặng' ? 'Nên tránh (xung nặng)' : 'Nên tránh (xung tuổi)';
  return 'Ngày thường';
}

function render(): void {
  if (!dateInput.value || !dateInput.validity.valid) {
    result.textContent = 'Chọn một ngày từ 1/1/2027 đến 25/1/2028.';
    return;
  }
  const birth = birthInput.value && birthInput.validity.valid ? birthInput.value : null;
  // Tuổi theo năm âm: người sinh trước Tết thuộc năm âm liền trước.
  const tuoi = birth ? yearCanChi(solarToLunar(birth).year) : null;
  const d = dayInfo(dateInput.value, tuoi);
  const kieng = [d.tamNuong && 'Tam Nương', d.nguyetKy && 'Nguyệt Kỵ'].filter(Boolean).join(', ');
  const rows: [string, string][] = [
    ['Âm lịch', `${d.lunar.day}/${d.lunar.month}${d.lunar.leap ? ' nhuận' : ''} năm ${canChiName(yearCanChi(d.lunar.year))}`],
    ['Can chi ngày', d.canChi],
    ['Sao trực nhật', `${d.star} (${d.hoangDao ? 'hoàng đạo' : 'hắc đạo'})`],
    ['Trực', d.truc],
    ['Việc hợp', d.viecHop.map((v) => VIEC[v]).join(', ') || 'Không có'],
    ['Ngày kiêng', kieng || 'Không phạm'],
    ['Giờ hoàng đạo', d.gioHoangDao.join(', ')],
    ['Hướng', `Hỷ Thần ${d.huong.hyThan}, Tài Thần ${d.huong.taiThan}`],
  ];
  const moon = moonTransit(dateInput.value);
  rows.push(['Mặt Trăng', moon.change ? `${moon.sign}, sang ${moon.change.sign} lúc ${moon.change.time}` : moon.sign]);
  if (tuoi) rows.unshift(['Tuổi', canChiName(tuoi)]);
  if (birth) {
    const so = personalNumbers(birth, dateInput.value);
    rows.push(
      ['Số chủ đạo', String(lifePath(birth))],
      ['Năm cá nhân', String(so.year)],
      ['Tháng cá nhân', String(so.month)],
      ['Ngày cá nhân', String(so.day)],
    );
    if (timeInput.value) {
      const bt = batTu(birth, timeInput.value);
      rows.push(
        ['Trụ năm', canChiName(bt.year)],
        ['Trụ tháng', canChiName(bt.month)],
        ['Trụ ngày', canChiName(bt.day)],
        ['Trụ giờ', canChiName(bt.hour)],
        ['Nhật chủ', bt.nhatChu],
        ['Tiết khí lúc sinh', bt.tietKhi],
      );
      const chart = natalChart(birth, timeInput.value, PLACES[placeInput.value] ?? null);
      rows.push(
        ['Cung Mọc', chart.houses ? formatLongitude(chart.houses.ascendant) : 'Chọn nơi sinh để xem cung Mọc và nhà'],
        ...chart.planets.map((p): [string, string] => [
          `${p.name} lúc sinh`,
          formatLongitude(p.longitude) + (p.house ? `, nhà ${p.house}` : ''),
        ]),
      );
    } else {
      rows.push(['Bát Tự, Bản Đồ Sao', 'Nhập giờ sinh để xem']);
    }
  }

  const h2 = document.createElement('h2');
  h2.className = d.kind;
  h2.textContent = title(d, tuoi !== null);
  const dl = document.createElement('dl');
  for (const [k, v] of rows) {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = k;
    dd.textContent = v;
    dl.append(dt, dd);
  }
  const nhac = buildReminders(DATES.map((x) => dayInfo(x, tuoi)), loiNhac).get(d.date)!;
  const quote = document.createElement('blockquote');
  quote.textContent = [nhac.text, nhac.note].filter(Boolean).join(' ');
  result.replaceChildren(h2, quote, dl);
}

document.querySelector('#form')!.addEventListener('submit', (e) => e.preventDefault());
dateInput.addEventListener('input', render);
birthInput.addEventListener('input', render);
timeInput.addEventListener('input', render);
placeInput.append(...Object.keys(PLACES).map((name) => new Option(name)));
placeInput.addEventListener('input', render);
render();
