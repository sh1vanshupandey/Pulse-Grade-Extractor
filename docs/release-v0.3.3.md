## Pulse Grade Exporter v0.3.3

First packaged release of the independent, MIT-licensed extension for IIT Hyderabad's Pulse student portal.

### Features
- Extract visible student name, roll number, course codes, names, types, credits and grades.
- Select one or multiple semesters before exporting.
- Optional SGPA and CGPA estimates, with a grade-point reference table.
- Standalone HTML download and A4 PDF export through Chrome's print dialogue.
- Custom Chrome extension icons; local-only processing without analytics or a separate server.

### Installation
Download `pulse-grade-exporter-v0.3.3.zip`, extract it into a folder, open `chrome://extensions/`, enable Developer mode and select Load unpacked. Choose the extracted folder containing `manifest.json`.

### Verification and limitations
The release workflow runs automated extraction and report-generation tests on fictional data and checks JavaScript syntax. Live authenticated portal compatibility and institute-specific GPA rules still require manual verification. Reports are unofficial personal exports, not official grade cards.

See the [README](https://github.com/sh1vanshupandey/Pulse-Grade-Extractor#readme), [privacy policy](https://github.com/sh1vanshupandey/Pulse-Grade-Extractor/blob/main/PRIVACY.md) and [changelog](https://github.com/sh1vanshupandey/Pulse-Grade-Extractor/blob/main/CHANGELOG.md).
