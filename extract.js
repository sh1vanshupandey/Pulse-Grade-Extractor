// This function is injected into the active tab's isolated world on demand.
function extractGrades() {
  if (location.origin !== 'https://pulse.iith.ac.in' || !/^\/course-info\/?$/.test(location.pathname)) {
    throw new Error('Open the IITH Pulse Course Info page first.');
  }
  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
  const text = el => clean(el?.innerText ?? el?.textContent);
  // The saved Pulse sidebar contains a two-line identity card.
  // Do not infer identity from course data or use account/session storage.
  const student = {name: null, rollNo: null};
  for (const card of document.querySelectorAll('aside div.min-w-0.flex-1')) {
    const [name, roll] = Array.from(card.children, el => clean(el.textContent));
    if (name && /^[A-Z]{2,5}\d{2}[A-Z0-9]{3,20}$/i.test(roll || '')) {
      student.name = name;
      student.rollNo = roll;
      break;
    }
  }
  const periods = [];
  for (const table of document.querySelectorAll('main section table')) {
    if (!table.getClientRects().length) continue;
    const headers = Array.from(table.querySelectorAll('thead tr:first-child th'), el => text(el).toLowerCase());
    const col = (...names) => headers.findIndex(h => names.includes(h));
    const idx = {code: col('code', 'course code'), course: col('course', 'course name'), credits: col('cr', 'credits'), type: col('type'), slot: col('slot'), department: col('dept', 'department'), venue: col('venue'), faculty: col('faculty'), grade: col('grade')};
    if ([idx.code, idx.course, idx.credits].some(i => i < 0)) continue;
    const section = table.closest('section');
    const period = text(section).match(/\b(?:JAN\s*[-–]\s*JUN|JUL\s*[-–]\s*NOV)\s+\d{4}\b/i)?.[0];
    if (!period) throw new Error('Could not identify a semester. Please check the portal layout.');
    const courses = [];
    for (const row of table.querySelectorAll('tbody tr')) {
      if (!row.getClientRects().length) continue;
      const cells = Array.from(row.cells, text);
      if (cells.length !== headers.length || !cells[idx.code] || !cells[idx.course]) continue;
      const get = key => idx[key] < 0 ? null : (cells[idx[key]] || null);
      courses.push(Object.fromEntries(Object.keys(idx).map(key => [key, get(key)])));
    }
    if (courses.length) periods.push({period, hasGradeColumn: idx.grade >= 0, courses});
  }
  if (!periods.length) throw new Error('No course tables found. Switch to List view and wait for the page to load.');
  return {student, source: location.origin + location.pathname, exportedAt: new Date().toISOString(), periods};
}
