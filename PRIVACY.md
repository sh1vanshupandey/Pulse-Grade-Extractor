# Privacy Policy — Pulse Grade Exporter

Last updated: 25 December 2026

Pulse Grade Exporter is an independent student-developed browser extension for creating personal reports from IIT Hyderabad's Pulse Course Information page.

## Information processed

When you click Extract grades on the supported page, the extension reads displayed information from the active tab: student name and roll number (if shown), semester labels, course codes and names, credits, type, grades, slots, department, venue and faculty fields that appear in the table. It also records the page address and export timestamp. The report uses the selected semesters and optional GPA calculations.

It does not read saved passwords, authentication cookies or website account storage. It relies on your existing Pulse login and does not access information that is not displayed in the course tables.

## Local processing and storage

Extraction and calculations occur within the browser. Report data is held in the extension popup and, when requested, in Chrome's in-memory session storage for the PDF preview. The preview removes its temporary storage record after retrieving it; otherwise it may remain until the browser session ends. HTML and PDF output files are saved by the browser at your request and remain until you delete them.

The extension does not transmit the processed data to the developer, external servers or advertisers. It has no analytics, trackers or remote scripts. The extension does not sell or share student data. Browser download locations, synchronisation settings and external sharing of exported files are controlled by the user and browser, not this extension.

## Permissions

- **activeTab:** lets the extension read the active supported page only when invoked.
- **scripting:** executes the local extraction function on that page.
- **storage:** temporarily transfers report data to the preview tab.

## Your choices

Do not run the extension if you do not want your displayed information processed. You can close the popup, remove the extension, and delete any downloaded reports. Only export records you are authorised to view. Review and redact reports before sharing them.

## Contact and affiliation

Questions or concerns can be raised in the [project repository](https://github.com/sh1vanshupandey/Pulse-Grade-Extractor/issues). Do not post any private student information or authentication details there.

This extension is not an official IIT Hyderabad service and its personal reports are not official transcripts. The institute's portal has its own terms and privacy practices.
