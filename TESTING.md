# Testing & Verification Report — Assignment #3

**Configured Roll Digit (`R`):** `5`  
**Derived Rules:** Discount = `10%` (`3+` distinct items), Service Charge = `PKR 200.00`, Item Cap = `min(capacity, 7)`, Studio Workload Cap = `15` total units.

---

## 1. Automated & Functional Test Cases (12 Required + Extra Checks)

Executed live in both **Google Chrome** and **Microsoft Edge** against a local HTTP server with `0` console errors or uncaught exceptions.

| Test | Input / Action | Expected Result | Actual Result | Pass/Fail |
| :--- | :--- | :--- | :--- | :--- |
| 1. Empty plan | Open `planner.html` with no selected items | Distinct = `0`; Subtotal, Discount, Service Charge, Final Total all `PKR 0.00` | Distinct `0`; all 4 monetary values displayed `PKR 0.00` | Pass |
| 2. Adding an existing item again | Add `SVC-101` (`qty=1`), then add `SVC-101` (`qty=2`) | No duplicate row; single row quantity becomes `3`; line cost `PKR 7500.00` | `planRows = 1`, quantity `3`, line cost `PKR 7500.00` | Pass |
| 3. Quantity at permitted maximum | Add `1` more of `SVC-101` (`capacity=4`, `2+R=7` -> max `4`) | Quantity updates to `4` (at cap) | Quantity `4`; feedback: `Updated "Landing Page Wireframe" quantity to 4.` | Pass |
| 4. Quantity above the maximum | Attempt to add `1` more of `SVC-101` when already at `4` | Rejected via `try...catch`; quantity stays `4`; error shown | Quantity stayed `4`; error: `Cannot add 1 of "Landing Page Wireframe". Maximum allowed per item is 4 (you already have 4).` | Pass |
| 5. Discount with 2 vs 3 distinct items | Plan A: `SVC-101` (`4`) + `SVC-201` (`7`). Plan B: add `SVC-303` (`1`) | Plan A: `0%` discount (`PKR 41700.00`). Plan B: `10%` discount `PKR 4300.00`, Final `PKR 38900.00` | Plan A: Distinct `2`, Discount `PKR 0.00`, Total `PKR 41700.00`. Plan B: Distinct `3`, Discount `PKR 4300.00`, Total `PKR 38900.00` | Pass |
| 6. Removing an item drops discount | Click `Remove` on `SVC-303` so 2 distinct items remain | Distinct returns to `2`; discount resets to `PKR 0.00`; total `PKR 41700.00` | Distinct `2`, Subtotal `PKR 41500.00`, Discount `PKR 0.00`, Total `PKR 41700.00` | Pass |
| 7. Search with mixed case & spaces | Type `"  wIrEfRaMe  "` into `#search-input` | Matches `Landing Page Wireframe (SVC-101)`; `selectedPlan` remains intact | `1` catalogue row shown (`Landing Page Wireframe (SVC-101)`); `2` plan rows preserved | Pass |
| 8. Search with no matches & restore | Type `"nonexistent xyz"`, then click `Show All` | Helpful empty message shown on 0 matches; `Show All` restores all 9 services | `noResultsVisible = true` with 0 rows; `Show All` restored all `9` rows | Pass |
| 9. Budget equal to final total | With 3-item total `PKR 38900.00`, enter `38900` and check budget | Exactly on budget (`PKR 0.00` remaining) with `.budget-exact` class | Text: `Exactly on budget! Remaining amount: PKR 0.00.`, class `budget-result budget-exact` | Pass |
| 10. Blank, zero, and negative budgets | Enter `""`, then `"0"`, then `"-250"` against `PKR 41700.00` plan | Blank -> invalid; `0` -> valid & over budget by `PKR 41700.00`; `-250` -> invalid | Blank -> `.budget-invalid`; `0` -> `Over budget (PKR 0.00). Exceeded by: PKR 41700.00.` (`.budget-over`); `-250` -> `.budget-invalid` | Pass |
| 11. Invalid form submission | Submit `registration.html` with `"   "` name, `"not-an-email"`, age `15`, date `2020-01-01`, no dropdown/radio/checkbox | Reload prevented; inline error shown beside each invalid control; summary stays hidden | All 7 inline errors displayed; `#confirmation-summary` stayed hidden | Pass |
| 12. Valid submission followed by Reset | Submit valid values (Ayesha Khan, age `24`, future date, scope, radio, 2 checkboxes, 37-char comment), then click `Reset Form` | Summary shown with entered values; `Reset` clears errors, hides summary, resets counter to `0 / 200 characters` | Summary visible (`Ayesha Khan`, `Personal Portfolio`, `37 / 200 characters`); after `Reset`, summary hidden, errors `""`, counter `0 / 200 characters` | Pass |

**Additional verified checks:**
- **Home page (`index.html`):** Embedded script populated `9` services, lowest `PKR 1500.00`, highest `PKR 8500.00`, `3` categories; inline `onclick="showWelcomeMessage()"` triggered expected `alert()`.
- **Clear Plan (`confirm()`):** Cancelling kept `2` plan rows unchanged; confirming cleared plan to `0` rows.
- **`do...while` demonstration (`node loop-practice.js`):** Processed 3 sample bookings (`4` units, `PKR 11000.00`) and verified empty-array guard (`Guard triggered: No bookings to process.`).

---

## 2. Manual Quotation Calculations vs. Program Output

### Manual Calculation #1 (2 Distinct Items — Below Discount Threshold)
- Items:
  - `SVC-101` (*Landing Page Wireframe*): `PKR 2500.00 × 4 = PKR 10000.00`
  - `SVC-201` (*Responsive Section Build*): `PKR 4500.00 × 7 = PKR 31500.00`
- Steps:
  1. Subtotal = `10000.00 + 31500.00 = PKR 41500.00`
  2. Discount = `PKR 0.00` (only 2 distinct items; threshold is 3)
  3. Service Charge = `100 + (20 × 5) = PKR 200.00`
  4. Final Total = `41500.00 - 0.00 + 200.00 = PKR 41700.00`
- **Program Output:** Distinct `2`, Subtotal `PKR 41500.00`, Discount `PKR 0.00`, Service Charge `PKR 200.00`, Final Total `PKR 41700.00` (**Exact match**).

### Manual Calculation #2 (3 Distinct Items — 10% Discount Applied)
- Items:
  - `SVC-101`: `PKR 2500.00 × 4 = PKR 10000.00`
  - `SVC-201`: `PKR 4500.00 × 7 = PKR 31500.00`
  - `SVC-303` (*Deployment & Hosting Check*): `PKR 1500.00 × 1 = PKR 1500.00`
- Steps:
  1. Subtotal = `10000.00 + 31500.00 + 1500.00 = PKR 43000.00`
  2. Discount = `10% of 43000.00 = PKR 4300.00` (3 distinct items)
  3. Service Charge = `PKR 200.00`
  4. Final Total = `43000.00 - 4300.00 + 200.00 = PKR 38900.00`
- **Program Output:** Distinct `3`, Subtotal `PKR 43000.00`, Discount `PKR 4300.00`, Service Charge `PKR 200.00`, Final Total `PKR 38900.00` (**Exact match**).

---

## 3. Browser, Responsive, Console & HTML Validation Evidence

- **Cross-Browser Testing:** Verified all 12 cases + Home + Clear Plan in **Google Chrome** and **Microsoft Edge**. All functional assertions, calculations, and error messages behaved identically across both browsers; no functional differences were observed (automated capture noted minor timing differences on 200ms CSS border transitions when screenshotting immediately after form clicks).
- **Narrow-Screen Usability (`375×812`):** Checked `planner.html` at `375px` width (`screenshots/planner-mobile.png`). Verified `document.documentElement.scrollWidth <= window.innerWidth` (`true`), single-column stacked panels, full-width filter/budget controls, and contained `.table-wrapper` horizontal scrolling.
- **Console Check:** `0` JavaScript runtime exceptions and `0` console errors in both Chrome and Edge.
- **HTML Validation (W3C Nu HTML Checker — `https://validator.w3.org/nu/`):**
  - `index.html`: `0` errors, `0` warnings
  - `planner.html`: `0` errors, `0` warnings
  - `registration.html`: `0` errors, `0` warnings
  - Evidence screenshot saved at `screenshots/html-validation.png` alongside `screenshots/planner.png`, `screenshots/validation-errors.png`, `screenshots/valid-submission.png`, `screenshots/home.png`, and `screenshots/planner-mobile.png`.
