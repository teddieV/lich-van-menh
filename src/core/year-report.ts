export type Theme = 'su-nghiep' | 'tai-chinh' | 'tinh-cam' | 'suc-khoe-tinh-than' | 'hoc-tap' | 'quan-he' | 'di-chuyen' | 'khac';
export type Polarity = 'thuan' | 'nghich' | 'trung-tinh';

export interface Claim {
  id: string;
  theme: Theme;
  claim: string;
  /** Yếu tố gốc của hệ dẫn tới nhận định. */
  basis: string;
  timing: string | null;
  polarity: Polarity;
  /** 1 (ai cũng đúng) .. 5 (rất cụ thể). */
  specificity: number;
  /** Mốc ngày dựa vào cung Mọc, Thiên Đỉnh hoặc nhà nên đổi theo giờ sinh. */
  theoGioSinh?: boolean;
}
export interface SystemClaims {
  system: string;
  /** Một dòng số liệu gốc đã tính, không phải lời bình. */
  soLieu?: string;
  /** Quy ước tính của hệ, ví dụ hệ chia nhà. */
  cachTinh?: string;
  /** Điều cần biết trước khi đọc các mốc của hệ này. */
  luuY?: string;
  claims: Claim[];
}
export interface Conflict { title: string; note: string; sides: { says: string; claimIds: string[] }[] }
/** Đẩy mạnh: tháng nên dồn sức. Cảnh báo: tháng cần để ý, không gợi ý ngày đẹp. */
export type FocusKind = 'day-manh' | 'canh-bao';
export interface Focus {
  loai: FocusKind;
  title: string;
  why: string;
  claimIds: string[];
  months: string[];
  actions: string[];
  /** Ngày đại cát nên dùng, kèm việc hợp của ngày đó. */
  days?: { date: string; viec: string[] }[];
}

/** Phần do AI viết. */
export interface YearSource {
  year: number;
  /** Cung tiểu hạn của năm, lấy từ lá số Tử Vi. */
  tieuHan?: string;
  systems: SystemClaims[];
  convergences: { title: string; summary: string; claimIds: string[] }[];
  conflicts: Conflict[];
  focus: Focus[];
}

export interface Convergence {
  title: string;
  summary: string;
  claimIds: string[];
  theme: Theme;
  polarity: Polarity;
  systems: string[];
  /** Trung bình độ cụ thể của các claim gộp vào. */
  do_cu_the: number;
  /** Mọi claim đều có độ cụ thể ≤ 2. */
  chungChung: boolean;
}

/** Nội dung data/year-2027.json mà app hiển thị. */
export interface YearReport extends Omit<YearSource, 'convergences'> {
  convergences: Convergence[];
  /** Mã các claim chỉ một hệ nói. */
  singletons: string[];
}

/** Ngày dẫn trong trọng tâm phải là ngày đại cát có thật và hợp đúng việc đã ghi. */
export function checkFocusDays(focus: Focus[], calendar: { date: string; daiCat: boolean; viecHop: string[] }[]): void {
  const byDate = new Map(calendar.map((d) => [d.date, d]));
  for (const { date, viec } of focus.flatMap((f) => f.days ?? [])) {
    const day = byDate.get(date);
    if (!day?.daiCat) throw new Error(`${date} không phải ngày đại cát trong lịch`);
    const sai = viec.filter((v) => !day.viecHop.includes(v));
    if (sai.length) throw new Error(`${date} không hợp việc: ${sai.join(', ')}`);
  }
}

/** Căn cứ có mốc ngày và dựa vào cung Mọc, Thiên Đỉnh hoặc nhà. */
const mocTheoGoc = (basis: string) => /cung Mọc|Thiên Đỉnh|nhà \d/.test(basis) && /\d+\/\d+/.test(basis);

/** Kiểm tra phần AI viết và tính các trường suy ra được, để độ cụ thể không do AI tự chấm lại. */
export function buildReport(source: YearSource): YearReport {
  const byId = new Map<string, { claim: Claim; system: string }>();
  for (const { system, claims, luuY } of source.systems) {
    if (claims.length > 12) throw new Error(`${system} có quá 12 nhận định`);
    for (const claim of claims) {
      if (byId.has(claim.id)) throw new Error(`Mã nhận định bị trùng: ${claim.id}`);
      if (!claim.basis.trim()) throw new Error(`${claim.id} thiếu basis`);
      if (claim.theoGioSinh && !luuY) throw new Error(`${claim.id} có mốc theo giờ sinh nhưng ${system} thiếu lưu ý`);
      if (!claim.theoGioSinh && mocTheoGoc(claim.basis)) throw new Error(`${claim.id} có mốc theo giờ sinh nhưng chưa đánh dấu`);
      byId.set(claim.id, { claim, system });
    }
  }
  const find = (id: string) => {
    const found = byId.get(id);
    if (!found) throw new Error(`Không có nhận định ${id}`);
    return found;
  };

  const convergences = source.convergences.map((c): Convergence => {
    const items = c.claimIds.map(find);
    const systems = [...new Set(items.map((x) => x.system))];
    if (systems.length < 2) throw new Error(`"${c.title}" phải có ít nhất 2 hệ`);
    const { theme, polarity } = items[0]!.claim;
    if (items.some((x) => x.claim.theme !== theme || x.claim.polarity !== polarity))
      throw new Error(`"${c.title}" gộp nhận định không cùng chủ đề và chiều`);
    const scores = items.map((x) => x.claim.specificity);
    return {
      ...c,
      theme,
      polarity,
      systems,
      do_cu_the: Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10,
      chungChung: scores.every((s) => s <= 2),
    };
  });

  for (const f of source.focus) {
    if (f.loai !== 'day-manh' && f.loai !== 'canh-bao') throw new Error(`Trọng tâm "${f.title}" chưa ghi loại`);
    if (f.loai === 'canh-bao' && f.days?.length) throw new Error(`Trọng tâm cảnh báo "${f.title}" không được gợi ý ngày đại cát`);
  }

  const conflictIds = source.conflicts.flatMap((c) => c.sides.flatMap((s) => s.claimIds));
  [...conflictIds, ...source.focus.flatMap((f) => f.claimIds)].forEach(find);
  const used = new Set([...conflictIds, ...source.convergences.flatMap((c) => c.claimIds)]);
  return { ...source, convergences, singletons: [...byId.keys()].filter((id) => !used.has(id)) };
}
