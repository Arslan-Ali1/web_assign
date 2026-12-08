# Design Note — Assignment #3

**Topic:** Personal Portfolio (*MySite* — Arslan Ali)  
**Configured Roll Last Digit (`R`):** `5` (set via `ROLL_LAST_DIGIT` in `data.js`)

---

## 1. Sketches of the Three Pages

### Page 1 — `index.html` (Home & Summary)
```text
+-----------------------------------------------------------------------+
| MySite                         [Home] [Project Planner] [Inquiry]     |
+-----------------------------------------------------------------------+
| HERO: Arslan Ali's Portfolio & Cost Planner      |  [Banner Image]    |
| [Open Planner] [Send Inquiry] [Welcome Note*]    |                    |
+-----------------------------------------------------------------------+
| LIVE SUMMARY (Calculated from data.js via embedded <script>)          |
| [Services: 9]  [Lowest: PKR 1500.00]  [Highest: PKR 8500.00] [Cats:3] |
| [Notice: Planner requires JavaScript; contact info if unavailable]    |
+-----------------------------------------------------------------------+
| Footer                                                                |
+-----------------------------------------------------------------------+
* Uses one inline onclick="showWelcomeMessage()" alert().
```

### Page 2 — `planner.html` (Interactive Planner)
```text
+-----------------------------------------------------------------------+
| MySite                         [Home] [Project Planner] [Inquiry]     |
+-----------------------------------------------------------------------+
| Active Rules Banner (10% discount for 3+ items, PKR 200 fee, cap 15)  |
+-----------------------------------+-----------------------------------+
| AVAILABLE SERVICES CATALOGUE      | YOUR SELECTED PLAN                |
| [Search...] [Category v] [ShowAll]| Studio Cap: X / 15 units          |
|-----------------------------------|-----------------------------------|
| Service | Cat | Price | Cap | Qty | Service | Qty | Cost | [Remove]   |
| (9 dynamic rows from data.js)     | (dynamic rows, kept on filter)    |
|                                   |-----------------------------------|
|                                   | Distinct: N | Subtotal | Discount |
|                                   | Service Charge | Final Total      |
|                                   | Budget: [_______] [Check Budget]  |
|                                   | Status: Within / Exact / Over     |
+-----------------------------------+-----------------------------------+
```

### Page 3 — `registration.html` (Project Inquiry Form)
```text
+-----------------------------------------------------------------------+
| MySite                         [Home] [Project Planner] [Inquiry]     |
+-----------------------------------------------------------------------+
| CLIENT & PROJECT DETAILS           | INQUIRY CONFIRMED (shown only    |
| Full Name*        | Email*         | when valid) / GUIDELINES         |
| Age (16-65)*      | Start Date*    |                                  |
| Project Type Dropdown*             | Full Name, Email, Age, Date,     |
| (o) Radio: Communication Method*   | Scope, Method, Deliverables,     |
| [x] Checkboxes: Deliverables*      | Comments                         |
| Comments (0 / 200 chars)           |                                  |
| [Submit Inquiry] [Reset Form]      |                                  |
+------------------------------------+----------------------------------+
```

---

## 2. Record Structure (`data.js` & `planner.js`)

**Catalogue record (`SERVICE_CATALOGUE` element):**
```js
{
  id: "SVC-101",                  // Unique string ID
  name: "Landing Page Wireframe", // Display name
  category: "Design & UI",        // One of 3 categories
  price: 2500,                    // Numeric unit price in PKR
  capacity: 4,                    // Available capacity
  description: "Structured..."    // Short service summary
}
```

**Selected plan record (`selectedPlan` element):**
```js
{
  id: "SVC-101",
  name: "Landing Page Wireframe",
  category: "Design & UI",
  price: 2500,
  capacity: 4,
  quantity: 2                     // Validated integer >= 1
}
```

---

## 3. Pseudocode

### A. Adding an Item to the Plan
```text
FUNCTION handleAddService(serviceId, requestedQty):
  FIND service in SERVICE_CATALOGUE matching serviceId
  IF requestedQty is blank OR not an integer OR requestedQty <= 0 THEN
    THROW error "Invalid quantity"
  END IF

  maxAllowed = MIN(service.capacity, 2 + ROLL_LAST_DIGIT)

  // Search selectedPlan with a while loop to prevent duplicates
  index = 0
  foundIndex = -1
  WHILE index < selectedPlan.length DO
    IF selectedPlan[index].id == serviceId THEN
      foundIndex = index
      BREAK
    END IF
    index = index + 1
  END WHILE

  currentQty = (foundIndex != -1) ? selectedPlan[foundIndex].quantity : 0
  IF currentQty + requestedQty > maxAllowed THEN
    THROW error "Exceeds item limit"
  END IF

  IF totalPlanUnits(selectedPlan) + requestedQty > 15 THEN
    THROW error "Exceeds Studio Workload Cap (15 units)"
  END IF

  IF foundIndex != -1 THEN
    selectedPlan[foundIndex].quantity = currentQty + requestedQty
  ELSE
    PUSH copy of service with quantity = requestedQty onto selectedPlan
  END IF

  CALL renderPlanAndQuotation()
END FUNCTION
```

### B. Calculating the Quotation
```text
FUNCTION calculateQuotation(planItems):
  IF planItems.length == 0 THEN
    RETURN { distinctCount: 0, subtotal: 0, discount: 0, serviceCharge: 0, finalTotal: 0 }
  END IF

  subtotal = 0
  FOR each item IN planItems DO
    subtotal = subtotal + (item.price * item.quantity)
  END FOR

  discount = 0
  IF planItems.length >= 3 THEN
    discount = subtotal * ((5 + ROLL_LAST_DIGIT) / 100)
  END IF

  serviceCharge = 100 + (20 * ROLL_LAST_DIGIT)
  finalTotal = subtotal - discount + serviceCharge

  RETURN { distinctCount: planItems.length, subtotal, discount, serviceCharge, finalTotal }
END FUNCTION
```

---

## 4. Additional Business Rule & Justification

**Rule:** **Studio Workload Cap (`MAX_PLAN_TOTAL_UNITS = 15`)**  
Across all selected services combined, a single project plan cannot exceed **15 total units**.

**Justification:** Unlike the individual item limit (`min(capacity, 2 + R)`), which bounds one service at a time, a real solo freelance portfolio studio cannot deliver unlimited quantities across multiple services simultaneously within one sprint. This rule protects delivery timelines, shows a live `Studio Cap: X / 15 units` indicator in the UI, blocks additions or increases that exceed 15 units using `throw`/`try...catch`, and leaves the four-step quotation arithmetic clean and exact.

---

## 5. DOM Tree Sample (`planner.html` — Quotation Breakdown Section)

```text
<section id="quotation-summary">
  ├── <h3 id="quote-heading">
  │     └── #text: "Quotation Breakdown"
  ├── <ul class="quote-list">                   <-- Parent
  │     ├── <li class="quote-item">             <-- Child 1 (Sibling A)
  │     │     ├── <span>
  │     │     │     └── #text: "Distinct Selected Items"
  │     │     └── <strong id="quote-distinct-items">
  │     │           └── #text: "0"
  │     ├── <li class="quote-item">             <-- Child 2 (Sibling B)
  │     │     ├── <span>
  │     │     │     └── #text: "Subtotal"     <-- Text Node
  │     │     └── <strong id="quote-subtotal">
  │     │           └── #text: "PKR 0.00"
  │     ├── <li class="quote-item"> ... </li>   <-- Child 3 (Discount)
  │     ├── <li class="quote-item"> ... </li>   <-- Child 4 (Service Charge)
  │     └── <li class="quote-item quote-total"> <-- Child 5 (Final Total)
  └── <p id="discount-status-msg">
        └── #text: "Select at least 3 distinct services..."
```

- **Parent:** `<ul class="quote-list">`
- **Children:** The five `<li>` elements inside `<ul class="quote-list">`
- **Two Siblings:** The first `<li class="quote-item">` (Distinct Selected Items) and the second `<li class="quote-item">` (Subtotal) — or inside the second `<li>`, `<span>` and `<strong id="quote-subtotal">`
- **Text Node:** `"Subtotal"` inside the `<span>` of the second `<li>`
