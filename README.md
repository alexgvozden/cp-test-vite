# cp-test-vite

A small tip calculator built with Vite, React and TypeScript. It is a public test app deployed to GitHub Pages at https://alexgvozden.github.io/cp-test-vite/.

## Pages

- **Calculator** (`#/`) — enter the bill, pick a tip, add or remove guests and split the total.
- **Tip rates** (`#/rates`) — common tipping habits by country, loaded from `public/rates.json`.
- **Quick guide** (`#/guide`) — short notes on tipping, loaded from `public/notes/`.

## Scripts

```sh
npm install
npm run dev         # start the dev server
npm run build       # typecheck and build to dist/
npm run preview     # serve the build under /cp-test-vite/
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint
npm test            # vitest
```

## Build settings

The site is built with base path `/cp-test-vite/`. When `VITE_CP_KEY` is set at build time, the page includes the Continuous Product script with `VITE_CP_RELEASE` as its release; with no key the script line is left out.

## Visits

`visit.mjs` opens the site in Playwright with a fresh browser context per visit:

```sh
node visit.mjs --do error|request|slow|all --times 20 --url <address> [--phone] [--ok]
```

`--ok` makes normal visits that use the same buttons and pages without hitting the three problem cases.

## Deployment

Every push to `main` (or a manual run) builds the site with the repository variable `CP_KEY` and deploys `dist/` with GitHub Pages.
