const extract = document.getElementById('extract');
const download = document.getElementById('download');
const pdf = document.getElementById('pdf');
const identity = document.getElementById('identity');
const status = document.getElementById('status');
const summary = document.getElementById('summary');
const semesters = document.getElementById('semesters');
const selectAll = document.getElementById('select-all');
const clearAll = document.getElementById('clear-all');
const selectionCount = document.getElementById('selection-count');
const gpaOptions = document.getElementById('gpa-options');
const showSGPA = document.getElementById('show-sgpa');
const showCGPA = document.getElementById('show-cgpa');
let data = null;

function selectedData() {
  if (!data) return null;
  const periods = data.periods.filter((_, i) => summary.querySelector(`input[value="${i}"]`)?.checked);
  return periods.length ? {...data, periods, showSGPA: showSGPA.checked, showCGPA: showCGPA.checked,
    ...(showCGPA.checked ? {allPeriods: data.periods} : {})} : null;
}
function updateSelection() {
  const selected = selectedData();
  const count = selected?.periods.length || 0;
  const courses = selected?.periods.reduce((n, p) => n + p.courses.length, 0) || 0;
  selectionCount.textContent = count ? `${count} of ${data.periods.length} semesters selected · ${courses} courses` : 'Select at least one semester to export.';
  pdf.disabled = download.disabled = !selected;
  selectAll.disabled = !data || count === data.periods.length;
  clearAll.disabled = count === 0;
}
summary.addEventListener('change', updateSelection);
function setAll(checked) {
  for (const box of summary.querySelectorAll('input[type="checkbox"]')) box.checked = checked;
  updateSelection();
}
selectAll.addEventListener('click', () => setAll(true));
clearAll.addEventListener('click', () => setAll(false));
extract.addEventListener('click', async () => {
  extract.disabled = true; download.disabled = true; pdf.disabled = true; data = null; identity.hidden = true; identity.replaceChildren();
  semesters.hidden = true; gpaOptions.hidden = true; summary.replaceChildren(); selectionCount.textContent = ''; status.textContent = 'Reading visible course tables…';
  try {
    const [tab] = await chrome.tabs.query({active: true, currentWindow: true});
    if (!tab?.url || !/^https:\/\/pulse\.iith\.ac\.in\/course-info\/?(?:[?#].*)?$/.test(tab.url)) throw new Error('Open https://pulse.iith.ac.in/course-info in the active tab.');
    const [result] = await chrome.scripting.executeScript({target: {tabId: tab.id}, func: extractGrades});
    if (!result?.result) throw new Error('No data received. Reload Pulse and use List view.');
    data = result.result;
    const courses = data.periods.flatMap(p => p.courses);
    const graded = courses.filter(c => c.grade && !/^[-—–]+$/.test(c.grade)).length;
    status.textContent = `${courses.length} courses found; ${graded} with displayed grades. Check that all semesters are listed.`;
    data.periods.forEach((p, i) => {
      const row = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.value = String(i); checkbox.checked = true;
      const details = document.createElement('span');
      details.textContent = p.period;
      const info = document.createElement('small');
      const gradedCount = p.courses.filter(c => c.grade && !/^[-—–]+$/.test(c.grade)).length;
      info.textContent = `${p.courses.length} courses · ${gradedCount} with grades`;
      details.append(info); row.append(checkbox, details); summary.append(row);
    });
    const name = document.createElement('strong');
    name.textContent = data.student?.name || 'Student name not found';
    const roll = document.createElement('span');
    roll.textContent = data.student?.rollNo || 'Roll number not found';
    identity.append(name, roll); identity.hidden = false;
    semesters.hidden = false; gpaOptions.hidden = false; updateSelection();
  } catch (error) { status.textContent = error.message || String(error); }
  finally { extract.disabled = false; }
});
download.addEventListener('click', async () => {
  const selected = selectedData();
  if (!selected) return;
  try {
    const response = await fetch(chrome.runtime.getURL('template.html'));
    if (!response.ok) throw new Error('Cannot load the report template.');
    const html = buildReport(selected, await response.text());
    const url = URL.createObjectURL(new Blob([html], {type:'text/html;charset=utf-8'}));
    const link = document.createElement('a'); link.href = url; link.download = `pulse-grades-${new Date().toISOString().slice(0,10)}.html`;
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    status.textContent = 'HTML report download requested.';
  } catch (error) { status.textContent = error.message || String(error); }
});

// Hand off the report to a normal extension tab, so the print dialog is not
// dependent on the short-lived popup. Session storage is in memory only.
pdf.addEventListener('click', async () => {
  const selected = selectedData();
  if (!selected) return;
  pdf.disabled = true;
  const key = 'report-' + crypto.randomUUID();
  try {
    await chrome.storage.session.set({[key]: selected});
    await chrome.tabs.create({url: chrome.runtime.getURL('preview.html') + '#' + key});
  } catch (error) {
    await chrome.storage.session.remove(key).catch(() => {});
    status.textContent = error.message || String(error);
    updateSelection();
  }
});
