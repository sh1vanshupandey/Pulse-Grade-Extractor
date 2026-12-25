# Contributing

Thanks for helping improve Pulse Grade Exporter.

## Report a bug or suggest a feature

Open a [GitHub issue](https://github.com/sh1vanshupandey/Pulse-Grade-Extractor/issues). Include the extension version, browser/version, expected result, observed result and steps to reproduce. If relevant, describe the semester or course table structure without disclosing personal records.

**Never attach an authenticated portal page, credentials, cookies, session tokens, private URLs, actual student names, roll numbers, grades or unredacted report screenshots.** Use fictional data or redact every identifying detail.

For privacy-sensitive bugs, do not include sensitive details in a public issue; open a minimal issue requesting a private contact channel.

## Code contributions

1. Fork the repository and create a descriptive branch.
2. Keep the implementation dependency-free unless a new dependency is justified.
3. Use the existing local-first architecture and minimum required browser permissions.
4. Add regression tests with fictional data for extraction, course filters, grade-point calculations or report generation as appropriate.
5. Run `node --test tests/*.test.cjs` (Node.js 22+) and check JavaScript syntax.
6. For UI changes, load the unpacked extension in Chrome/Chromium and test it with an account you are authorised to use. Never access other students' accounts.
7. Open a pull request explaining the change, tests performed and known limitations. Update the README or changelog when applicable.

Keep changes focused, escape data before rendering it in HTML, and avoid adding analytics, remote scripts or collection of student records. Do not work around the portal's authentication or access controls.

By submitting contributions, you agree that your contributions may be distributed under the project's MIT licence; only submit content that you have the right to license.
