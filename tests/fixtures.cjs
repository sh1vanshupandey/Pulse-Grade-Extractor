// Synthetic examples only. No real student records are included in this project.
const student = { name: 'DEMO STUDENT (FICTIONAL)', rollNo: 'XX25DEMO00001' };
const course = (code, name, credits, grade, type = 'Core') =>
  ({ code, course: name, credits: String(credits), grade, type });
const periods = [
  { period: 'JAN-JUN 2027', hasGradeColumn: false, courses: [
    course('DEMO301', 'Example Research Project', 3, null, 'Thesis')
  ] },
  { period: 'JUL-NOV 2026', hasGradeColumn: true, courses: [
    course('DEMO201', 'Example Computational Methods', 3, 'A-', 'Core'),
    course('DEMO202', 'Example Laboratory', 2, 'B-', 'Departmental Core Laboratory')
  ] },
  { period: 'JAN-JUN 2026', hasGradeColumn: true, courses: [
    course('DEMO101', 'Example Mathematical Methods', 4, 'A+', 'Departmental Core Theory'),
    course('DEMO102', 'Example Elective', 2, 'C', 'Departmental Elective'),
    course('DEMO103', 'Example Community Activity', 1, 'S', 'Additional'),
    course('DEMO104', 'Example Optional Module', 1, 'A', 'Additional')
  ] }
];
module.exports = { student, course, periods };
