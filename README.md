# Pulse Grade Exporter v0.3 (GPA update, 0.3.1)

1. Unzip and open `chrome://extensions` in Chrome or Chromium.
2. Enable Developer mode. Click Load unpacked and choose the folder containing `manifest.json`. Remove or disable the old version to avoid duplicate icons.
3. Sign in normally at `https://pulse.iith.ac.in/course-info`. Select List view, clear filters and expand all semesters.
4. Click the extension, then Extract grades. Verify your name, roll number and semester counts.
5. Choose any semesters using the checkboxes. All detected semesters are selected initially. Use Clear all then select the desired semesters, or Select all to restore them. Both exports include only checked semesters and their course count. Empty selection disables both export buttons.
6. Optionally check Show SGPA or Show cumulative CGPA (both off by default). The grading-system table always appears at the end.
7. Click Export PDF, then Print / Save as PDF in the preview tab. In Chrome's print dialog select Save as PDF, A4 and Save. For a cleaner report, disable browser headers and footers. Alternatively click Download HTML report in the extension popup.

The name and roll number are read from the visible Pulse sidebar identity card; no student details are hardcoded. If they are not found the report displays Not available. Grades are read as displayed; missing grades are never inferred. The report is an unofficial personal export, not an institute-issued transcript.

The extension uses activeTab and scripting to read the requested page, and storage to pass data temporarily in memory to the print preview. The preview removes the temporary data after reading it. Reloading a preview requires extracting again. No cookies, login credentials or account storage are read; there are no external requests or servers. The downloaded HTML is standalone.

The default template is provisional; `template.html` and `report.js` define layout and fields. The extractor uses the saved Course Info page's structure; the live authenticated portal has not been tested.

GPA estimates are credit-weighted. S/S*/U/AU and missing/incomplete grades are excluded; F/FS/FR count as zero points. CGPA includes all detected semesters through the latest selected one, excludes Additional courses, and uses the latest published grade for repeated course codes. Course substitutions and official adjustments are not available in the visible tables. Estimates with missing/unknown grades are flagged provisional. Compare with the official grade card. Grade scale follows IITH academic handbook (65th Senate, section 3.5.5) and the institute faculty orientation document.
