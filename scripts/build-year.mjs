// Ghép data/year-source-2027.json (phần AI viết) thành data/year-2027.json cho app và data/year-2027.md để đọc.
// Chạy: npm run year:build
import fs from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error' });
try {
  const { buildReport, checkFocusDays } = await server.ssrLoadModule('/src/core/year-report.ts');
  const r = buildReport(JSON.parse(fs.readFileSync('data/year-source-2027.json', 'utf8')));
  checkFocusDays(r.focus, JSON.parse(fs.readFileSync('data/days.json', 'utf8')));
  fs.writeFileSync('data/year-2027.json', JSON.stringify(r, null, 1));

  const byId = new Map(r.systems.flatMap((s) => s.claims.map((c) => [c.id, { ...c, system: s.system }])));
  const line = (id) => {
    const c = byId.get(id);
    return `- **${c.system}** (${id}, cụ thể ${c.specificity}/5${c.timing ? `, ${c.timing}` : ''}): ${c.claim} *Cơ sở: ${c.basis}.*`;
  };
  const month = (m) => `${Number(m.slice(5))}/${m.slice(0, 4)}`;
  const VIEC = { 'mo-hang': 'mở hàng', 'xin-viec': 'xin việc', 'ky-ket': 'ký kết', 'di-xa': 'đi xa' };
  const ngay = (d) => `${Number(d.date.slice(8))}/${Number(d.date.slice(5, 7))}${d.viec.length ? ` (${d.viec.map((v) => VIEC[v]).join(', ')})` : ''}`;
  const md = [
    `# Tổng quan ${r.year}`, '',
    'Tính theo lịch truyền thống, chỉ để tham khảo. Bốn hệ cùng nói một điều chưa phải bằng chứng là điều đó đúng.', '',
    '## Bốn hệ và số liệu gốc', '',
    ...r.systems.flatMap((s) => [`**${s.system}:** ${s.soLieu}. *${[s.cachTinh, s.luuY].filter(Boolean).join(' ')}*`, '']),
    '## Trọng tâm năm', '',
    ...r.focus.flatMap((f, i) => [`### ${i + 1}. ${f.title}`, '', `${f.loai === 'canh-bao' ? 'Tháng cần để ý' : 'Tháng nên đẩy mạnh'}: ${f.months.map(month).join(', ')}`, '', ...(f.days?.length ? [`Ngày đại cát: ${f.days.map(ngay).join('; ')}`, ''] : []), `${f.why} (${f.claimIds.join(', ')})`, '', ...f.actions.map((a) => `- ${a}`), '']),
    '## Điểm hội tụ', '',
    ...r.convergences.flatMap((c) => [`### ${c.title}`, '', `${c.systems.length} hệ, độ cụ thể ${String(c.do_cu_the).replace('.', ',')}/5${c.chungChung ? ' — **chung chung**' : ''}`, '', c.summary, '', ...c.claimIds.map(line), '']),
    '## Điểm mâu thuẫn', '',
    ...r.conflicts.flatMap((c) => [`### ${c.title}`, '', ...c.sides.flatMap((s) => [`**${s.claimIds.length ? '' : 'Lịch ngày: '}${s.says}**`, '', ...s.claimIds.map(line), '']), c.note, '']),
    '## Chỉ một hệ nói', '', ...r.singletons.map(line), '',
  ].join('\n');
  fs.writeFileSync('data/year-2027.md', md);
  console.log('Nhận định:', byId.size, '| hội tụ:', r.convergences.length, '| mâu thuẫn:', r.conflicts.length, '| đơn lẻ:', r.singletons.join(' '));
  r.convergences.forEach((c) => console.log(`${c.do_cu_the} ${c.chungChung ? '[chung chung]' : ''} ${c.title} (${c.systems.length} hệ)`));
} finally {
  await server.close();
}
