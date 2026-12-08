# Development Log — Assignment #3

## Development Stages

1. **Stage 1 — Shared Data, Styling, and Home Summary (`data.js`, `style.css`, `index.html`, `loop-practice.js`)**  
   Extracted inline styles from Assignment #2's `index.html` into a shared responsive `style.css`, then updated its initial blue palette to the requested warm cream, brown, dark-text, white, and divider colours. Created `data.js` with 9 portfolio service records across 3 categories and derived business-rule constants (`R = 5`). Added embedded JavaScript in `index.html` to compute service count, lowest price, highest price, and categories dynamically, plus one inline `onclick="showWelcomeMessage()"` alert button and a visible JavaScript requirement notice. Created `loop-practice.js` to demonstrate a guarded `do...while` loop in Node/console.

2. **Stage 2 — Interactive Project Planner (`planner.html`, `planner.js`)**  
   Implemented dynamic table rendering from `SERVICE_CATALOGUE`, combined name search (trimmed, case-insensitive) and category filtering, duplicate-preventing `while`-loop lookup on `selectedPlan`, per-item quantity limits (`min(capacity, 2 + R)`), the additional Studio Workload Cap (`15` total units), 4-step quotation calculation, budget validation distinguishing `""` from `0`, `try...catch` error handling, and `confirm()`-gated plan clearing.

3. **Stage 3 — Project Inquiry Form & Cross-Browser Verification (`registration.html`, `registration.js`)**  
   Built semantic form groups (`fieldset`, `legend`, `label`), custom `novalidate` JS validation (spaces-only names, regex email, age `16–65`, `Date` check rejecting past dates, required dropdown, radio, and checkboxes, live 200-char counter), safe `textContent` confirmation summary, and full reset handling. Ran W3C Nu HTML validation and automated Chrome + Edge tests.

---

## Actual Bugs Recorded & Fixed

### Bug 1 — W3C HTML Validation Error on Footer Image Path
- **Symptom:** Running the W3C Nu HTML Validator (`https://validator.w3.org/nu/`) reported an `error` on all three HTML pages: *`Bad value "./imges/social (1).png" for attribute "src" on element "img": Illegal character in path segment. Space is not allowed.`* Plus 4 `info` notices on `index.html` for `<article class="stat-card">` lacking headings.
- **Cause:** One existing Assignment #2 asset filename in `./imges/` contained a literal space (`social (1).png`), and summary metric boxes used `<article>` instead of `<div>`.
- **Correction:** Percent-encoded the image URL as `./imges/social%20(1).png` across `index.html`, `planner.html`, and `registration.html`, and changed the 4 metric cards in `index.html` to `<div class="stat-card">`.
- **Test:** Re-ran W3C Nu HTML Validator on all 3 pages; all 3 returned `0` errors and `0` warnings/info messages.

### Bug 2 — Mobile Grid Blowout & Clipped Quantity Input Numbers
- **Symptom:** In screenshot inspection (`375px` mobile and `1280px` desktop), `.planner-layout` stretched wider than `375px` because of the wide table inside `.panel`, and the catalogue `Qty` `<input type="number">` looked blank because its `1` digit was squeezed by padding.
- **Cause:** CSS Grid items default to `min-width: auto`, preventing `.table-wrapper` from scrolling horizontally inside a `1fr` track; additionally, `input[type="number"]` (`0,1,1` specificity) had `padding: 0.58rem 0.75rem`, overriding `.qty-input` (`0,1,0` specificity).
- **Correction:** Added `min-width: 0` on `.planner-layout > *, .form-layout > *`, changed selector to `input[type="number"].qty-input` with `padding: 0.35rem 0.25rem`, and tuned desktop container/column sizing.
- **Test:** Re-captured `planner.png` and `planner-mobile.png` in headless Chrome (`375px` check returned `document.documentElement.scrollWidth <= window.innerWidth === true`) and verified `1` and all table columns render cleanly without clipping.

### Scope Mistake Prevented / Corrected
During quotation calculation design, keeping `subtotal` or loop counters as top-level variables causes repeated calls to `calculateQuotation()` to accumulate stale sums from earlier selections. Ensuring `subtotal`, `discount`, and loop counters (`i`, `index`) are declared locally with `let`/`const` inside `calculateQuotation()` and `findSelectedItemIndex()` guarantees every calculation starts cleanly from zero.

---

## Design Decision Changed

- **Original choice:** Use `<input type="number" id="budget-input">` for the budget checker on `planner.html`.
- **Why it changed:** Browsers normalize non-numeric text (such as `"abc"`) inside `<input type="number">` to an empty string `""` before JavaScript reads `.value`, making it impossible to distinguish blank input from invalid non-numeric text in error messages. Switching `#budget-input` to `type="text" inputmode="decimal"` lets `parseBudgetAmount()` read the exact entered text, distinguish `""`, `"abc"`, `"-250"`, and valid `"0"`, and show accurate `try...catch` error messages.
