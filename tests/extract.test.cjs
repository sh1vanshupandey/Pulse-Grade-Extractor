const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.resolve(__dirname, '..', 'extract.js'), 'utf8');
const leaf = textContent => ({ textContent });
function table(period, headers, rows, visible = true) {
  return {
    getClientRects: () => visible ? [1] : [],
    closest: () => leaf(period),
    querySelectorAll(selector) {
      if (selector === 'thead tr:first-child th') return headers.map(leaf);
      if (selector === 'tbody tr') return rows.map(({ cells, visible = true }) => ({
        getClientRects: () => visible ? [1] : [], cells: cells.map(leaf)
      }));
      return [];
    }
  };
}
function extract(tables, { origin = 'https://pulse.iith.ac.in', pathname = '/course-info', identity = true } = {}) {
  const ctx = vm.createContext({
    location: { origin, pathname },
    document: { querySelectorAll(selector) {
      if (selector === 'aside div.min-w-0.flex-1')
        return identity ? [{ children: [leaf('DEMO STUDENT'), leaf('XX25DEMO00001')] }] : [];
      if (selector === 'main section table') return tables;
      return [];
    } }
  });
  vm.runInContext(source, ctx);
  return JSON.parse(JSON.stringify(ctx.extractGrades()));
}

test('reads identity, visible rows, reordered columns and course types', () => {
  const t = table('JUL-NOV 2026', ['Grade', 'Course name', 'Code', 'Credits', 'Type'], [
    { cells: ['A', ' Example Course  ', 'DEMO1', '3', 'Departmental Elective'] },
    { cells: ['B', 'Hidden', 'DEMO2', '1', 'Core'], visible: false },
    { cells: ['A', 'Invalid', 'DEMO3'] }
  ]);
  const data = extract([t]);
  assert.deepEqual(data.student, { name: 'DEMO STUDENT', rollNo: 'XX25DEMO00001' });
  assert.equal(data.periods.length, 1);
  assert.equal(data.periods[0].courses.length, 1);
  assert.equal(data.periods[0].courses[0].course, 'Example Course');
  assert.equal(data.periods[0].courses[0].type, 'Departmental Elective');
  assert.equal(data.periods[0].courses[0].grade, 'A');
});

test('unpublished grades and missing identity are not invented', () => {
  const t = table('JAN-JUN 2027', ['Code', 'Course', 'Cr', 'Type'], [
    { cells: ['DEMO1', 'Example Project', '3', 'Thesis'] }
  ]);
  const data = extract([t], { identity: false });
  assert.equal(data.student.name, null);
  assert.equal(data.student.rollNo, null);
  assert.equal(data.periods[0].hasGradeColumn, false);
  assert.equal(data.periods[0].courses[0].grade, null);
});

test('origin and page checks reject unrelated pages', () => {
  assert.throws(() => extract([], { origin: 'https://example.com' }), /Open the IITH Pulse/);
  assert.throws(() => extract([], { pathname: '/profile' }), /Open the IITH Pulse/);
});

test('empty or hidden course tables return a useful error', () => {
  assert.throws(() => extract([]), /No course tables found/);
  assert.throws(() => extract([table('JUL-NOV 2026', ['Code','Course','Cr'], [
    { cells: ['X','Example','2'] }
  ], false)]), /No course tables found/);
});
