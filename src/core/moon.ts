const R = 27;
const TEN: [number, string][] = [
  [1, 'Trăng mới'], [6, 'Trăng non'], [9, 'Trăng thượng huyền'], [13, 'Trăng gần tròn'], [16, 'Trăng tròn'],
  [20, 'Trăng khuyết dần'], [26, 'Trăng hạ huyền'], [30, 'Trăng tàn'],
];

/** Hình phần sáng của trăng theo ngày âm, vẽ trong khung 56×56. Nửa đầu tháng sáng bên phải. */
export function moon(lunarDay: number): { path: string; name: string } {
  const phase = (2 * Math.PI * (lunarDay - 1)) / 29.5;
  const cos = Math.cos(phase);
  const outer = phase < Math.PI ? 1 : 0;
  // Trăng lưỡi liềm thì cung trong lõm về phía sáng, trăng quá nửa thì lồi sang phía tối.
  const inner = cos > 0 ? 1 - outer : outer;
  const rx = Math.round(R * Math.abs(cos) * 10) / 10;
  return {
    path: `M28 1 A${R} ${R} 0 0 ${outer} 28 55 A${rx} ${R} 0 0 ${inner} 28 1 Z`,
    name: TEN.find(([last]) => lunarDay <= last)![1],
  };
}
