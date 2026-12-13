# #073 — Web Automation Lab (Intermediate)

Learn the shape of browser test automation — safely, offline, against a mock site.

## Simulation notice
This is a **simulation**. Steps run only against the built-in mock shop rendered on this page. It does **not** drive a real browser, visit real websites, or automate any third-party service. Real tools (Selenium, Playwright) work the same way conceptually: find element, then act, then assert.

## Features
- **Step builder**: Go to page, Click element, Type into field, Assert page contains text, Assert element exists, Wait (simulated). Reorder (up/down buttons) and delete steps; steps persist in `localStorage`.
- **Mock shop under test**: home / login / shop / cart pages with working mock logic — demo login (`demo` / `demo123`), wrong-password error, add-to-cart, totals in ₹, mock checkout.
- **Preset scenarios**: login success, login failure message, add-to-cart total check.
- **Runner**: executes steps sequentially against the mock DOM, updating the mock site live, with a PASS/FAIL log per step and a summary. Failures explain themselves (e.g. clicking an element that is not on the current page).
- Validation (value required for Type/Assert-text, 30-step limit) and empty states.

## How to run
Open `index.html` in any modern browser (`file://` works). No server, build step or internet needed.

## Tech
Single self-contained HTML file, inline CSS + vanilla JavaScript. No CDN, external assets or APIs.

## Honest limits
- The mock site is a tiny state machine, not a real web app: no network, no timing races, no selectors beyond element names.
- "Wait" is a simulated pause; real automation waits on conditions, not fixed sleeps.
- Passing here proves your step logic, not that a real site would behave the same.

Built by MITHAIGHAR TOUFIQ
