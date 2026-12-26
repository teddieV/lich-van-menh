import { batTu } from '../core/battu';
import { formatLongitude, natalChart } from '../core/astro';
import { canChiName } from '../core/day';
import { lifePath } from '../core/numerology';
import { isRealDate, parseProfileFile, tuoiOf, type Birth, type ProfileFile } from '../core/profile';
import { PLACES } from '../places';
import { clearProfile, saveProfile } from '../store';
import { ending, h } from './dom';

function facts(birth: Birth): [string, string][] {
  const rows: [string, string][] = [['Tuổi', canChiName(tuoiOf(birth.solar))], ['Số chủ đạo', String(lifePath(birth.solar))]];
  if (!birth.time) return [...rows, ['Bát Tự, cung Mọc', 'Cần giờ sinh']];
  const bt = batTu(birth.solar, birth.time);
  const chart = natalChart(birth.solar, birth.time, birth.coordinates);
  const planet = (name: string) => formatLongitude(chart.planets.find((p) => p.name === name)!.longitude);
  return [
    ...rows,
    ['Nhật chủ', bt.nhatChu],
    ['Mặt Trời', planet('Mặt Trời')],
    ['Mặt Trăng', planet('Mặt Trăng')],
    ['Cung Mọc', chart.houses ? formatLongitude(chart.houses.ascendant) : 'Cần nơi sinh'],
  ];
}

/** Bốn trụ xếp cột như trên lá số Bát Tự. */
function pillars({ solar, time }: Birth): HTMLElement | null {
  if (!time) return null;
  const bt = batTu(solar, time);
  return h('dl', { class: 'tru', 'aria-label': 'Bốn trụ' }, ...([['Năm', bt.year], ['Tháng', bt.month], ['Ngày', bt.day], ['Giờ', bt.hour]] as const)
    .map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, ...canChiName(v).split(' ').map((x) => h('span', {}, x, ' '))))));
}

/** `onChange` được gọi sau khi hồ sơ trên máy đã đổi. */
export function profileScreen(current: ProfileFile | null, onChange: () => void, today: string): HTMLElement {
  const status = h('p', { class: 'status', role: 'status' });
  const fail = (e: unknown) => {
    status.textContent = e instanceof Error ? e.message : String(e);
    status.classList.add('error');
    status.scrollIntoView({ block: 'center' });
  };
  const birth = current?.profile.birth;
  const places = [...new Set([...(birth?.place ? [birth.place] : []), ...Object.keys(PLACES)])];

  const field = (label: string, control: HTMLElement) => h('label', { class: 'field' }, h('span', {}, label), control);
  const form = h('form', { class: 'form', novalidate: true, onsubmit: (e) => {
    e.preventDefault();
    const data = new FormData(form as HTMLFormElement);
    const get = (k: string) => String(data.get(k) ?? '').trim();
    const solar = get('solar');
    if (!isRealDate(solar) || solar < '1900-01-01' || solar > '2026-12-31') return fail(new Error('Nhập ngày sinh từ 1/1/1900 đến 31/12/2026.'));
    const time = get('time') || null;
    const place = get('place') || null;
    const coordinates = place === null ? null : place === birth?.place ? birth.coordinates : PLACES[place] ?? null;
    const next: Birth = { solar, time, place, coordinates };
    // Lá số và Tổng quan năm làm riêng cho một lá số: đổi ngày, giờ hay nơi sinh thì bản cũ không còn đúng.
    const same = birth && birth.solar === solar && birth.time === time && birth.place === place;
    if ((current?.yearReport || current?.laSo) && !same && !confirm('Đổi ngày, giờ hoặc nơi sinh thì lá số Tử Vi và phần Tổng quan năm đang có sẽ bị bỏ. Vẫn lưu?')) return;
    try {
      saveProfile({ profile: { name: get('name'), birth: next }, laSo: same ? current!.laSo : null, yearReport: same ? current!.yearReport : null });
      onChange();
    } catch (err) {
      fail(err);
    }
  } },
    field('Tên', h('input', { name: 'name', type: 'text', autocomplete: 'off', value: current?.profile.name })),
    field('Ngày sinh (dương lịch)', h('input', { name: 'solar', type: 'date', min: '1900-01-01', max: '2026-12-31', value: birth?.solar })),
    field('Giờ sinh (giờ Việt Nam)', h('input', { name: 'time', type: 'time', value: birth?.time })),
    field('Nơi sinh', h('select', { name: 'place' }, h('option', { value: '' }, 'Chưa chọn'), ...places.map((p) => h('option', { value: p, selected: p === birth?.place }, p)))),
    h('button', { type: 'submit', class: 'primary' }, 'Lưu hồ sơ'));

  const file = h('input', { type: 'file', accept: '.json,application/json', class: 'file', onchange: async () => {
    const picked = (file as HTMLInputElement).files?.[0];
    if (!picked) return;
    try {
      saveProfile(parseProfileFile(await picked.text()));
      onChange();
    } catch (err) {
      fail(err);
    }
  } });

  return h(
    'main',
    { class: 'profile' },
    h('header', { class: 'plate-thang plate-la-so' }, h('h1', {}, 'Hồ sơ'), h('p', {}, 'Chỉ lưu trong trình duyệt trên máy này, không gửi đi đâu')),
    birth && h('section', { class: 'facts' },
      h('h2', {}, current!.profile.name || 'Hồ sơ của bạn'),
      pillars(birth),
      h('dl', { class: 'so-lieu' }, ...[...facts(birth), ['Lá số Tử Vi', current!.laSo ? 'Đã có, dùng cho mục Kiêng' : 'Chưa có, hãy nạp lại file hồ sơ']].map(([k, v]) => h('div', {}, h('dt', {}, k!), h('dd', {}, v!))))),
    status,
    h('section', {},
      h('h2', {}, birth ? 'Nạp lại từ file' : 'Nạp từ file'),
      h('p', {}, 'Chọn file ho-so-app.json. File này có sẵn cả lá số Tử Vi và phần Tổng quan năm.'),
      h('label', { class: 'pick' }, 'Chọn file', file)),
    // Đã có hồ sơ thì ít khi sửa tay, nên gấp lại; chưa có thì mở sẵn.
    h('details', { class: 'nhap-tay', open: !birth }, h('summary', {}, birth ? 'Sửa bằng tay' : 'Hoặc nhập tay'),
      h('p', {}, 'Nhập tay thì lịch vẫn tô đúng ngày theo tuổi. Riêng lá số Tử Vi và Tổng quan năm chỉ có trong file.'), form),
    current && h('button', { type: 'button', class: 'danger', onclick: () => {
      if (!confirm('Xóa hồ sơ khỏi trình duyệt này? Muốn dùng lại thì phải nạp file hoặc nhập lại.')) return;
      clearProfile();
      onChange();
    } }, 'Xóa hồ sơ trên máy này'),
    ...ending('ho-so', today),
  );
}
