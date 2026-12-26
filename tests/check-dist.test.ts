/// <reference types="node" />
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { checkDist, privateTerms } from '../scripts/check-dist.mjs';

let dir: string;
const put = (name: string, text: string) => {
  fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
  fs.writeFileSync(path.join(dir, name), text);
};
beforeEach(() => { dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lvm-')); });
afterEach(() => fs.rmSync(dir, { recursive: true }));

describe('kiểm tra bản build', () => {
  const terms = ['Nguyễn Thử', '1990-01-02'];
  test('bản sạch thì qua', () => {
    put('index.html', '<p>Lịch</p>');
    put('assets/a.js', 'const x = 1');
    expect(checkDist(dir, terms)).toEqual([]);
  });
  test('có tên hoặc ngày sinh ở bất kỳ tệp chữ nào thì báo, không in lại nội dung riêng tư', () => {
    put('assets/a.js', 'const n = "Nguyễn Thử"');
    put('sw.js', '1990-01-02');
    const loi = checkDist(dir, terms);
    expect(loi).toHaveLength(2);
    expect(loi.join()).not.toMatch(/Nguyễn|1990/);
  });
  test('bắt cả khi chữ có dấu bị viết dạng \\u', () => {
    put('assets/a.js', 'const n = "Nguy\\u1EC5n Th\\u1eed"');
    expect(checkDist(dir, terms)).toHaveLength(1);
  });
  test('tệp dữ liệu lạ thì báo dù nội dung là gì', () => {
    for (const f of ['ho-so-app.json', 'year-2027.md', 'lich.ics', 'a.js.map']) put(f, '');
    expect(checkDist(dir, [])).toHaveLength(4);
  });
  test('thư mục rỗng thì báo', () => expect(checkDist(dir, terms)).toHaveLength(1));
});

test('lấy chuỗi riêng tư từ hồ sơ và Tổng quan năm', () => {
  const t = privateTerms(
    { name: 'Nguyễn Thử', birth: { solar: '1990-01-02', time: '08:09', place: 'Bệnh viện X' } },
    { systems: [{ claims: [{ claim: 'Một nhận định dài về công việc', basis: 'Một căn cứ đủ dài của lá số' }] }], tieuHan: 'Tý' },
  );
  expect(t).toEqual(expect.arrayContaining(['Nguyễn Thử', '1990-01-02', '2/1/1990', 'Bệnh viện X', 'Một nhận định dài về công việc', 'Một căn cứ đủ dài của lá số']));
  expect(t).not.toContain('Tý');
});

test('lá số Tử Vi lọt vào tệp js thì báo, dù viết bằng loại dấu nháy nào', () => {
  const laSo = [{ cung: 'Mệnh', chi: 'Tý', sao: ['Sao Một', 'Sao Hai', 'Sao Ba'] }, { cung: 'Phụ Mẫu', chi: 'Sửu', sao: ['Sao Bốn'] }];
  const terms = privateTerms({ name: 'Nguyễn Thử', birth: { solar: '1990-01-02' } }, null, laSo);
  put('assets/a.js', 'const s=["Sao Một","Sao Bốn"]');
  expect(checkDist(dir, terms)).toEqual([]);
  for (const q of ['"', "'", '`']) {
    put('assets/a.js', `const s=[${['Sao Một', 'Sao Hai', 'Sao Ba'].map((x) => q + x + q).join(', ')}]`);
    expect(checkDist(dir, terms), q).toHaveLength(1);
  }
});
