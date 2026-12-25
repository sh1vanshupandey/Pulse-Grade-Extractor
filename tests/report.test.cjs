const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { student, course, periods } = require('./fixtures.cjs');

const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'report.js'), 'utf8'), ctx);
const template = fs.readFileSync(path.join(root, 'template.html'), 'utf8');
const base = { student, periods: [periods[1]], allPeriods: periods, exportedAt: '2026-12-25T00:00:00Z' };

test('grade-point mapping, weighted GPA and Unicode minus', () => {
  const grades = ['A+', 'A', 'A−', 'B', 'B−', 'C', 'C−', 'D', 'F', 'FS', 'FR'];
  const expected = [10, 10, 9, 8, 7, 6, 5, 4, 0, 0, 0];
  grades.forEach((g, i) => assert.equal(ctx.calculateGPA([course('X', 'Synthetic', 1, g)]).value, expected[i].toFixed(2)));
  assert.equal(ctx.calculateGPA(periods[1].courses).value, '8.20');
});

test('non-GPA, pending and invalid grades/credits handled independently', () => {
  const result = ctx.calculateGPA([
    course('X', 'Synthetic', 2, 'B'), course('Y', 'Synthetic', 3, 'S'),
    course('Z', 'Synthetic', 4, 'S*'), course('U', 'Synthetic', 1, 'U'),
    course('AU', 'Synthetic', 1, 'AU'), course('I', 'Synthetic', 1, 'I'),
    course('P', 'Synthetic', 3, null), course('Q', 'Synthetic', 3, '—'),
    course('R', 'Synthetic', 'invalid', 'A'), course('T', 'Synthetic', 3, 'UNKNOWN')
  ]);
  assert.equal(result.value, '8.00');
  assert.equal(result.pending, 3);
  assert.equal(result.unknown, 2);
  assert.equal(ctx.calculateGPA(periods[0].courses).value, null);
});

test('additional numeric credits are excluded from cumulative GPA only', () => {
  assert.equal(ctx.calculateGPA(periods[2].courses).value, '8.86');
  assert.equal(ctx.calculateGPA(periods[2].courses, true).value, '8.67');
});

test('CGPA uses earlier hidden semesters and excludes later semesters', () => {
  const result = ctx.cumulativeGPA(base);
  assert.match(result, /CGPA estimate: 8\.45 \/ 10/);
  assert.match(result, /2 detected semester\(s\)/);
  assert.doesNotMatch(result, /JAN-JUN 2027/);
});

test('CGPA replacement by matching course code', () => {
  const first = { period: 'JAN-JUN 2025', courses: [course('X', 'Repeat example', 3, 'FR')] };
  const repeat = { period: 'JUL-NOV 2025', courses: [course('X', 'Repeat example', 3, 'B')] };
  const pending = { period: 'JAN-JUN 2026', courses: [course('X', 'Repeat example', 3, null)] };
  const result = ctx.cumulativeGPA({ periods: [pending], allPeriods: [pending, repeat, first] });
  assert.match(result, /CGPA estimate: 8\.00 \/ 10/);
  assert.match(result, /Latest published grade used/);
  assert.match(result, /provisional/);
});

test('invalid semester strings do not silently produce a CGPA', () => {
  assert.match(ctx.cumulativeGPA({ periods: [{ period: 'invalid', courses: [] }] }), /Not available/);
});

test('all four optional GPA settings preserve selected course types', () => {
  for (const showSGPA of [false, true]) {
    for (const showCGPA of [false, true]) {
      const html = ctx.buildReport({ ...base, showSGPA, showCGPA }, template);
      assert.match(html, /Course type/);
      assert.match(html, /Departmental Core Laboratory/);
      assert.match(html, /DEMO201/);
      assert.doesNotMatch(html, /DEMO101|DEMO301|\{\{[A-Z_]+\}\}/);
      assert.match(html, /Grading system/);
      assert.match(html, /2 listed courses/);
      assert.equal(html.includes('SGPA estimate:'), showSGPA);
      assert.equal(html.includes('CGPA estimate:'), showCGPA);
    }
  }
});

test('student and course data are HTML escaped; unavailable values use a dash', () => {
  const d = { ...base, student: { name: '<script>bad</script>', rollNo: '"123"' },
    periods: [{ period: 'JAN-JUN 2026', courses: [course('A&1', '<b>Fake</b>', 3, null, null)] }] };
  const html = ctx.buildReport(d, template);
  assert.doesNotMatch(html, /<script>bad|<b>Fake<\/b>/);
  assert.match(html, /&lt;script&gt;bad&lt;\/script&gt;/);
  assert.match(html, /&quot;123&quot;|&#34;123&#34;/);
  assert.match(html, /A&amp;1/);
  assert.match(html, /class="course-type">\s*—/);
});
