// Print a standalone demonstration report from the same report builder used in Chrome.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { student, periods } = require('../tests/fixtures.cjs');
const root = path.resolve(__dirname, '..');
const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root, 'report.js'), 'utf8'), ctx);
const data = { student, periods: periods.slice(1), allPeriods: periods, showSGPA: true, showCGPA: true, exportedAt: '2026-12-25T00:00:00Z' };
const html = ctx.buildReport(data, fs.readFileSync(path.join(root, 'template.html'), 'utf8'));
process.stdout.write(html);
