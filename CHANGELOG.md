# Changelog

All notable changes to this project are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- A page of picnic places, starting with the lake.

### Fixed

- The Next item button on the plain picnic page now cycles back to the first item after the last one instead of showing an error.
- The lake picture on the picnic places page now loads instead of returning not found.
- The picnic basket picture on the plain picnic page now loads instead of returning not found.
- Splitting the bill with no guests no longer shows an error page; the split is declined until a guest is added.
- Converting a bill total to pounds now shows the converted amount instead of an error page.
- Writing a message after removing the first guest now uses whoever is still in the group instead of showing an error page.

## [0.1.0] - 2026-12-25

### Added

- Tip calculator with tip choices, guest list and bill splitting.
- Tip rates page loaded from `rates.json`.
- Quick guide page with short notes loaded from `public/notes/`.
- Continuous Product script line in `index.html`, controlled by `VITE_CP_KEY` and `VITE_CP_RELEASE`.
- GitHub Pages workflow and Playwright visit script `visit.mjs`.
