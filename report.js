// Escape portal-supplied strings before inserting into HTML.
function escapeHTML(value) {
  return String(value ?? '—').replace(
    /[&<>"']/g,
    c => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[c])
  );
}

// Grade-point mapping
const GRADE_POINTS = Object.freeze({
  'A+': 10,
  'A': 10,
  'A-': 9,
  'B': 8,
  'B-': 7,
  'C': 6,
  'C-': 5,
  'D': 4,
  'F': 0,
  'FS': 0,
  'FR': 0
});

// Normalize grade symbols
function normalizedGrade(grade) {
  return String(grade ?? '')
    .trim()
    .toUpperCase()
    .replace(/[−–]/g, '-');
}

// Determine chronological semester order
function termOrder(period) {
  const match = String(period).match(
    /\b(JAN|JUL)\s*[-–]\s*(?:JUN|NOV)\s+(\d{4})\b/i
  );

  return match
    ? Number(match[2]) * 2 +
      (match[1].toUpperCase() === 'JUL' ? 1 : 0)
    : NaN;
}

// Calculate credit-weighted GPA
function calculateGPA(courses, cumulative = false) {
  let points = 0;
  let credits = 0;
  let pending = 0;
  let unknown = 0;

  for (const c of courses) {

    // Exclude additional courses from CGPA
    if (
      cumulative &&
      /^additional\b/i.test(String(c.type ?? '').trim())
    ) {
      continue;
    }

    const g = normalizedGrade(c.grade);

    // Non-GPA grades
    if (['S', 'S*', 'U', 'AU'].includes(g)) {
      continue;
    }

    // Pending or incomplete grades
    if (!g || /^[-—]+$/.test(g) || g === 'I') {
      pending++;
      continue;
    }

    // Unrecognized grades
    if (!Object.hasOwn(GRADE_POINTS, g)) {
      unknown++;
      continue;
    }

    const cr = String(c.credits ?? '').trim();

    if (
      !/^\d+(?:\.\d+)?$/.test(cr) ||
      !Number.isFinite(Number(cr))
    ) {
      unknown++;
      continue;
    }

    credits += Number(cr);
    points += Number(cr) * GRADE_POINTS[g];
  }

  return {
    value: credits > 0
      ? (points / credits).toFixed(2)
      : null,
    pending,
    unknown
  };
}

// Format GPA
function gpaText(result) {
  return result.value === null
    ? 'Not available'
    : `${result.value} / 10`;
}

// Display notes for provisional GPA calculations
function gpaNote(result) {
  const parts = [];

  if (result.pending) {
    parts.push(
      `${result.pending} pending or ungraded course(s) excluded`
    );
  }

  if (result.unknown) {
    parts.push(
      `${result.unknown} unrecognized grade or credit value(s) excluded`
    );
  }

  return parts.length
    ? ` <span class="gpa-note">(provisional: ${parts.join('; ')})</span>`
    : '';
}

// Calculate cumulative GPA
function cumulativeGPA(data) {

  const max = Math.max(
    ...data.periods.map(p => termOrder(p.period))
  );

  if (!Number.isFinite(max)) {
    return `
      <section class="gpa-summary">
        <h2>CGPA estimate</h2>
        <p>Not available: semester dates could not be determined.</p>
      </section>
    `;
  }

  const periods = (data.allPeriods || data.periods)
    .filter(p => termOrder(p.period) <= max)
    .sort(
      (a, b) => termOrder(a.period) - termOrder(b.period)
    );

  const latest = periods.at(-1);

  if (!latest) return '';

  // Retain the latest published grade for repeated courses.
  const byCode = new Map();
  const pending = [];
  let repeated = 0;

  for (const p of periods) {
    for (const c of p.courses) {

      if (
        /^additional\b/i.test(String(c.type ?? '').trim())
      ) {
        continue;
      }

      const key = String(c.code ?? '')
        .trim()
        .toUpperCase();

      const g = normalizedGrade(c.grade);

      if (!g || /^[-—]+$/.test(g) || g === 'I') {
        pending.push(c);
        continue;
      }

      if (byCode.has(key)) {
        repeated++;
      }

      byCode.set(key, c);
    }
  }

  const result = calculateGPA(
    [...byCode.values(), ...pending],
    true
  );

  return `
    <section class="gpa-summary">
      <h2>
        CGPA estimate: ${gpaText(result)}
        ${gpaNote(result)}
      </h2>

      <p>
        Through ${escapeHTML(latest.period)} ·
        ${periods.length} detected semester(s),
        including earlier unselected semesters.
        Additional courses are excluded.
        ${repeated
          ? 'Latest published grade used for repeated course codes.'
          : ''}
        Substitutions and other official adjustments
        cannot be verified from the course tables.
      </p>
    </section>
  `;
}

// Grade-point reference table
function gradeScale() {

  const grades = [
    'A+', 'A', 'A-', 'B', 'B-', 'C',
    'C-', 'D', 'F/FS/FR', 'S', 'U', 'AU'
  ];

  const points = [
    10, 10, 9, 8, 7, 6,
    5, 4, 0, 0, 0, 0
  ];

  return `
    <section class="grade-scale">

      <h2>Grading system</h2>

      <table aria-label="Grade and corresponding points">

        <thead>
          <tr>
            <th scope="col">Grade</th>
            ${grades.map(
              g => `<th scope="col">${g}</th>`
            ).join('')}
          </tr>
        </thead>

        <tbody>
          <tr>
            <th scope="row">Points</th>
            ${points.map(
              p => `<td>${p}</td>`
            ).join('')}
          </tr>
        </tbody>

      </table>

      <p>
        S = Satisfactory;
        U = Unsatisfactory;
        AU = Audit;
        F/FS/FR = Fail (FS: supplementary, FR: repeat).
        S, U and AU are not included in GPA.
        I = Incomplete;
        — = grade not displayed.
      </p>

    </section>
  `;
}

// Generate the final academic report
function buildReport(data, template) {

  const rows = data.periods.map(({ period, courses }) => {

    const result = data.showSGPA
      ? calculateGPA(courses)
      : null;

    return `
      <section class="semester">

        <h2>${escapeHTML(period)}</h2>

        <table>

          <thead>
            <tr>
              <th>Course code</th>
              <th>Course name</th>
              <th>Course type</th>
              <th>Credits</th>
              <th>Grade</th>
            </tr>
          </thead>

          <tbody>

            ${courses.map(c => `
              <tr>
                <td>${escapeHTML(c.code)}</td>

                <td>${escapeHTML(c.course)}</td>

                <td class="course-type">
                  ${escapeHTML(c.type || '—')}
                </td>

                <td>${escapeHTML(c.credits)}</td>

                <td>${escapeHTML(c.grade)}</td>
              </tr>
            `).join('')}

          </tbody>

        </table>

        ${result ? `
          <p class="gpa-line">
            SGPA estimate: ${gpaText(result)}
            ${gpaNote(result)}
          </p>
        ` : ''}

      </section>
    `;

  }).join('\n');

  const count = data.periods
    .flatMap(p => p.courses).length;

  const values = {

    STUDENT_NAME: escapeHTML(
      data.student?.name || 'Not available'
    ),

    ROLL_NO: escapeHTML(
      data.student?.rollNo || 'Not available'
    ),

    SEMESTER_TABLES: rows,

    EXPORTED_AT: escapeHTML(
      new Date(data.exportedAt).toLocaleString()
    ),

    COURSE_COUNT: String(count),

    GPA_SUMMARY: data.showCGPA
      ? cumulativeGPA(data)
      : '',

    GRADE_SCALE: gradeScale()

  };

  return template.replace(
    /\{\{(STUDENT_NAME|ROLL_NO|SEMESTER_TABLES|EXPORTED_AT|COURSE_COUNT|GPA_SUMMARY|GRADE_SCALE)\}\}/g,
    (_, key) => values[key]
  );
}
