/**
 * Interactive Project Planner Logic (Page 2)
 * Uses SERVICE_CATALOGUE and BUSINESS_RULES from data.js.
 */

const selectedPlan = [];
let hasCheckedBudget = false;

// DOM references using getElementById() and querySelector()
const rulesSummaryEl = document.getElementById("rules-summary");
const searchInputEl = document.getElementById("search-input");
const categoryFilterEl = document.getElementById("category-filter");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const catalogueBodyEl = document.getElementById("catalogue-body");
const noResultsMsgEl = document.getElementById("no-results-msg");
const feedbackEl = document.getElementById("planner-feedback");

const planTableEl = document.querySelector("#plan-table");
const planBodyEl = document.getElementById("plan-body");
const emptyPlanMsgEl = document.getElementById("empty-plan-msg");
const workloadStatusEl = document.getElementById("workload-status");
const distinctCountLabelEl = document.getElementById("distinct-count-label");
const clearPlanBtn = document.getElementById("clear-plan-btn");

const quoteDistinctEl = document.getElementById("quote-distinct-items");
const quoteSubtotalEl = document.getElementById("quote-subtotal");
const quoteDiscountLabelEl = document.getElementById("quote-discount-label");
const quoteDiscountEl = document.getElementById("quote-discount");
const quoteServiceLabelEl = document.getElementById("quote-service-label");
const quoteServiceEl = document.getElementById("quote-service-charge");
const quoteFinalTotalEl = document.getElementById("quote-final-total");
const discountStatusMsgEl = document.getElementById("discount-status-msg");

const budgetInputEl = document.getElementById("budget-input");
const checkBudgetBtn = document.getElementById("check-budget-btn");
const budgetResultEl = document.getElementById("budget-result");

/**
 * Formats a numeric PKR value to two decimal places for display.
 * @param {number} amount
 * @returns {string}
 */
function formatMoney(amount) {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return "PKR " + safeAmount.toFixed(2);
}

/**
 * Returns the maximum permitted quantity for a catalogue item:
 * the smaller of its available capacity and (2 + R).
 * @param {{ capacity: number }} item
 * @returns {number}
 */
function getMaxAllowedQuantity(item) {
  return Math.min(item.capacity, BUSINESS_RULES.maxQuantityCap);
}

/**
 * Calculates total units currently selected across all items in the plan.
 * @param {Array<{ quantity: number }>} planItems
 * @returns {number}
 */
function getTotalPlanUnits(planItems) {
  let totalUnits = 0;
  for (let i = 0; i < planItems.length; i++) {
    totalUnits += planItems[i].quantity;
  }
  return totalUnits;
}

/**
 * Searches selectedPlan using a while loop to locate an existing item index by ID.
 * Returns -1 if not found.
 * @param {string} serviceId
 * @returns {number}
 */
function findSelectedItemIndex(serviceId) {
  let index = 0;
  while (index < selectedPlan.length) {
    if (selectedPlan[index].id === serviceId) {
      return index;
    }
    index++;
  }
  return -1;
}

/**
 * Displays a feedback banner message using classList and direct style update.
 * @param {string} message
 * @param {"info" | "error" | "success"} type
 */
function showFeedback(message, type) {
  feedbackEl.textContent = message;
  feedbackEl.classList.remove("feedback-info", "feedback-error", "feedback-success");
  feedbackEl.classList.add("is-visible", "feedback-" + type);
}

function clearFeedback() {
  feedbackEl.textContent = "";
  feedbackEl.classList.remove("is-visible", "feedback-info", "feedback-error", "feedback-success");
}

/**
 * Populates the category dropdown dynamically from SERVICE_CATALOGUE.
 */
function populateCategoryOptions() {
  const categories = [];
  for (let i = 0; i < SERVICE_CATALOGUE.length; i++) {
    const cat = SERVICE_CATALOGUE[i].category;
    if (!categories.includes(cat)) {
      categories.push(cat);
    }
  }

  for (let i = 0; i < categories.length; i++) {
    const option = document.createElement("option");
    option.value = categories[i];
    option.textContent = categories[i];
    categoryFilterEl.appendChild(option);
  }
}

/**
 * Filters SERVICE_CATALOGUE by trimmed case-insensitive search text and selected category.
 * @returns {Array<object>}
 */
function getFilteredServices() {
  const query = searchInputEl.value.trim().toLowerCase();
  const selectedCategory = categoryFilterEl.value;

  return SERVICE_CATALOGUE.filter(function (service) {
    const matchesName = service.name.toLowerCase().includes(query);
    const matchesCategory =
      selectedCategory === "all" || service.category === selectedCategory;
    return matchesName && matchesCategory;
  });
}

/**
 * Renders the filtered catalogue rows into #catalogue-body without touching selectedPlan.
 */
function renderCatalogue() {
  const filtered = getFilteredServices();
  catalogueBodyEl.textContent = "";

  if (filtered.length === 0) {
    noResultsMsgEl.classList.remove("hidden");
    return;
  }

  noResultsMsgEl.classList.add("hidden");

  for (let i = 0; i < filtered.length; i++) {
    const service = filtered[i];
    const maxLimit = getMaxAllowedQuantity(service);

    const row = document.createElement("tr");

    // Service name + description
    const nameCell = document.createElement("td");
    const nameStrong = document.createElement("strong");
    nameStrong.textContent = service.name + " (" + service.id + ")";
    const descP = document.createElement("p");
    descP.className = "service-desc";
    descP.textContent = service.description;
    nameCell.appendChild(nameStrong);
    nameCell.appendChild(descP);

    // Category badge
    const catCell = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = "category-badge";
    badge.textContent = service.category;
    catCell.appendChild(badge);

    // Price
    const priceCell = document.createElement("td");
    priceCell.className = "num-col";
    priceCell.textContent = formatMoney(service.price);

    // Capacity / Max allowed
    const capCell = document.createElement("td");
    capCell.className = "center-col";
    capCell.textContent = service.capacity + " / max " + maxLimit;

    // Quantity input
    const qtyCell = document.createElement("td");
    qtyCell.className = "center-col";
    const qtyInput = document.createElement("input");
    qtyInput.type = "number";
    qtyInput.min = "1";
    qtyInput.max = String(maxLimit);
    qtyInput.value = "1";
    qtyInput.className = "qty-input";
    qtyInput.setAttribute("aria-label", "Quantity for " + service.name);
    qtyInput.dataset.serviceId = service.id;
    qtyCell.appendChild(qtyInput);

    // Add button
    const actionCell = document.createElement("td");
    actionCell.className = "center-col";
    const addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "btn btn-primary btn-sm";
    addBtn.textContent = "Add";
    addBtn.dataset.serviceId = service.id;
    addBtn.addEventListener("click", function () {
      handleAddService(service.id, qtyInput);
    });
    actionCell.appendChild(addBtn);

    row.appendChild(nameCell);
    row.appendChild(catCell);
    row.appendChild(priceCell);
    row.appendChild(capCell);
    row.appendChild(qtyCell);
    row.appendChild(actionCell);
    catalogueBodyEl.appendChild(row);
  }
}

/**
 * Validates requested quantity and adds/updates a service in selectedPlan.
 * Uses throw and try...catch for invalid quantity or limit violations.
 * @param {string} serviceId
 * @param {HTMLInputElement} qtyInputEl
 */
function handleAddService(serviceId, qtyInputEl) {
  clearFeedback();

  try {
    const service = SERVICE_CATALOGUE.find(function (item) {
      return item.id === serviceId;
    });
    if (!service) {
      throw new Error("Selected service could not be found in the catalogue.");
    }

    const rawQty = qtyInputEl.value.trim();
    if (rawQty === "") {
      throw new Error("Please enter a quantity before adding " + service.name + ".");
    }

    const requestedQty = Number(rawQty);
    if (!Number.isInteger(requestedQty) || requestedQty <= 0) {
      throw new Error("Quantity must be a whole number of at least 1.");
    }

    const maxAllowed = getMaxAllowedQuantity(service);
    const existingIndex = findSelectedItemIndex(serviceId);
    const currentItemQty = existingIndex !== -1 ? selectedPlan[existingIndex].quantity : 0;
    const updatedItemQty = currentItemQty + requestedQty;

    if (updatedItemQty > maxAllowed) {
      throw new Error(
        "Cannot add " + requestedQty + " of \"" + service.name + "\". " +
        "Maximum allowed per item is " + maxAllowed + " (you already have " + currentItemQty + ")."
      );
    }

    const currentTotalUnits = getTotalPlanUnits(selectedPlan);
    if (currentTotalUnits + requestedQty > BUSINESS_RULES.maxPlanTotalUnits) {
      throw new Error(
        "Studio Workload Cap reached: a single plan cannot exceed " +
        BUSINESS_RULES.maxPlanTotalUnits + " total service units (currently " +
        currentTotalUnits + ")."
      );
    }

    if (existingIndex !== -1) {
      selectedPlan[existingIndex].quantity = updatedItemQty;
      showFeedback(
        "Updated \"" + service.name + "\" quantity to " + updatedItemQty + ".",
        "info"
      );
    } else {
      selectedPlan.push({
        id: service.id,
        name: service.name,
        category: service.category,
        price: service.price,
        capacity: service.capacity,
        quantity: requestedQty
      });
      showFeedback(
        "Added \"" + service.name + "\" (x" + requestedQty + ") to your project plan.",
        "success"
      );
    }

    qtyInputEl.value = "1";
    renderPlanAndQuotation();
  } catch (error) {
    showFeedback(error.message, "error");
    console.warn("Add service error:", error.message);
  }
}

/**
 * Updates quantity of an existing plan row, validating per-item and studio caps.
 * @param {string} serviceId
 * @param {HTMLInputElement} inputEl
 */
function handlePlanQuantityChange(serviceId, inputEl) {
  clearFeedback();

  try {
    const index = findSelectedItemIndex(serviceId);
    if (index === -1) {
      return;
    }

    const item = selectedPlan[index];
    const rawValue = inputEl.value.trim();
    if (rawValue === "") {
      throw new Error("Quantity cannot be blank. Use Remove to delete \"" + item.name + "\".");
    }

    const newQty = Number(rawValue);
    if (!Number.isInteger(newQty) || newQty < 1) {
      throw new Error("Quantity for \"" + item.name + "\" must be a whole number of at least 1.");
    }

    const maxAllowed = getMaxAllowedQuantity(item);
    if (newQty > maxAllowed) {
      throw new Error(
        "Maximum permitted quantity for \"" + item.name + "\" is " + maxAllowed + "."
      );
    }

    const unitsWithoutItem = getTotalPlanUnits(selectedPlan) - item.quantity;
    if (unitsWithoutItem + newQty > BUSINESS_RULES.maxPlanTotalUnits) {
      throw new Error(
        "Studio Workload Cap exceeded: total units across the plan cannot exceed " +
        BUSINESS_RULES.maxPlanTotalUnits + "."
      );
    }

    item.quantity = newQty;
    showFeedback("Updated \"" + item.name + "\" quantity to " + newQty + ".", "info");
    renderPlanAndQuotation();
  } catch (error) {
    showFeedback(error.message, "error");
    renderPlanAndQuotation();
  }
}

/**
 * Removes an item from selectedPlan by ID using Array.prototype.splice().
 * @param {string} serviceId
 */
function handleRemovePlanItem(serviceId) {
  clearFeedback();
  const index = findSelectedItemIndex(serviceId);
  if (index !== -1) {
    const removed = selectedPlan.splice(index, 1)[0];
    showFeedback("Removed \"" + removed.name + "\" from your plan.", "info");
    renderPlanAndQuotation();
  }
}

/**
 * Calculates quotation numbers strictly in the required order:
 * 1. Subtotal
 * 2. Discount (if >= 3 distinct items)
 * 3. Service charge (if non-empty)
 * 4. Final total = Subtotal - discount + service charge
 * @param {Array<{ price: number, quantity: number }>} planItems
 * @returns {{ distinctCount: number, subtotal: number, discount: number, serviceCharge: number, finalTotal: number }}
 */
function calculateQuotation(planItems) {
  const distinctCount = planItems.length;

  if (distinctCount === 0) {
    return {
      distinctCount: 0,
      subtotal: 0,
      discount: 0,
      serviceCharge: 0,
      finalTotal: 0
    };
  }

  let subtotal = 0;
  for (let i = 0; i < planItems.length; i++) {
    subtotal += planItems[i].price * planItems[i].quantity;
  }

  let discount = 0;
  if (distinctCount >= BUSINESS_RULES.discountMinDistinctItems) {
    discount = Math.round(subtotal * (BUSINESS_RULES.discountRatePercent / 100) * 100) / 100;
  }

  const serviceCharge = BUSINESS_RULES.serviceChargePkr;
  const finalTotal = Math.round((subtotal - discount + serviceCharge) * 100) / 100;

  return {
    distinctCount: distinctCount,
    subtotal: subtotal,
    discount: discount,
    serviceCharge: serviceCharge,
    finalTotal: finalTotal
  };
}

/**
 * Parses and validates user budget text, distinguishing blank from valid zero.
 * Throws descriptive errors for blank, non-numeric, or negative values.
 * @param {string} rawBudget
 * @returns {number}
 */
function parseBudgetAmount(rawBudget) {
  const trimmed = rawBudget.trim();

  // Distinguish blank input ("") from a valid numeric zero (0)
  if (trimmed === "") {
    throw new Error("Invalid budget: please enter a numeric amount (0 or higher).");
  }

  const numericBudget = Number(trimmed);
  if (Number.isNaN(numericBudget) || !Number.isFinite(numericBudget)) {
    throw new Error("Invalid budget: \"" + trimmed + "\" is not a valid number.");
  }

  if (numericBudget < 0) {
    throw new Error("Invalid budget: budget cannot be negative.");
  }

  return numericBudget;
}

/**
 * Compares the entered budget against the current finalTotal and updates DOM + CSS classes.
 */
function evaluateBudgetAgainstPlan() {
  const quote = calculateQuotation(selectedPlan);
  budgetResultEl.classList.remove(
    "hidden",
    "budget-within",
    "budget-exact",
    "budget-over",
    "budget-invalid"
  );

  try {
    const budget = parseBudgetAmount(budgetInputEl.value);
    const diff = Math.round((budget - quote.finalTotal) * 100) / 100;

    if (Math.abs(diff) < 0.005) {
      budgetResultEl.textContent =
        "Exactly on budget! Remaining amount: " + formatMoney(0) + ".";
      budgetResultEl.classList.add("budget-exact");
      budgetResultEl.style.color = "#8a5a00";
    } else if (diff > 0) {
      budgetResultEl.textContent =
        "Within budget (" + formatMoney(budget) + "). Remaining amount: " +
        formatMoney(diff) + ".";
      budgetResultEl.classList.add("budget-within");
      budgetResultEl.style.color = "#1b6b3a";
    } else {
      budgetResultEl.textContent =
        "Over budget (" + formatMoney(budget) + "). Exceeded by: " +
        formatMoney(Math.abs(diff)) + ".";
      budgetResultEl.classList.add("budget-over");
      budgetResultEl.style.color = "#a61d24";
    }
  } catch (error) {
    budgetResultEl.textContent = error.message;
    budgetResultEl.classList.add("budget-invalid");
    budgetResultEl.style.color = "#a61d24";
  }
}

/**
 * Renders selectedPlan table rows, studio workload status, quotation values, and budget status.
 */
function renderPlanAndQuotation() {
  planBodyEl.textContent = "";

  if (selectedPlan.length === 0) {
    planTableEl.classList.add("hidden");
    emptyPlanMsgEl.classList.remove("hidden");
  } else {
    planTableEl.classList.remove("hidden");
    emptyPlanMsgEl.classList.add("hidden");

    for (let i = 0; i < selectedPlan.length; i++) {
      const item = selectedPlan[i];
      const maxAllowed = getMaxAllowedQuantity(item);
      const lineCost = item.price * item.quantity;

      const row = document.createElement("tr");

      const nameCell = document.createElement("td");
      const titleEl = document.createElement("strong");
      titleEl.textContent = item.name;
      const metaEl = document.createElement("div");
      metaEl.className = "service-desc";
      metaEl.textContent = formatMoney(item.price) + " each (max " + maxAllowed + ")";
      nameCell.appendChild(titleEl);
      nameCell.appendChild(metaEl);

      const qtyCell = document.createElement("td");
      qtyCell.className = "center-col";
      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.min = "1";
      qtyInput.max = String(maxAllowed);
      qtyInput.value = String(item.quantity);
      qtyInput.className = "qty-input";
      qtyInput.setAttribute("aria-label", "Plan quantity for " + item.name);
      qtyInput.addEventListener("change", function () {
        handlePlanQuantityChange(item.id, qtyInput);
      });
      qtyCell.appendChild(qtyInput);

      const costCell = document.createElement("td");
      costCell.className = "num-col";
      costCell.textContent = formatMoney(lineCost);

      const removeCell = document.createElement("td");
      removeCell.className = "center-col";
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-danger btn-sm";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", function () {
        handleRemovePlanItem(item.id);
      });
      removeCell.appendChild(removeBtn);

      row.appendChild(nameCell);
      row.appendChild(qtyCell);
      row.appendChild(costCell);
      row.appendChild(removeCell);
      planBodyEl.appendChild(row);
    }
  }

  // Update Studio Workload Cap indicator
  const totalUnits = getTotalPlanUnits(selectedPlan);
  workloadStatusEl.textContent =
    "Studio Cap: " + totalUnits + " / " + BUSINESS_RULES.maxPlanTotalUnits + " units";
  if (totalUnits >= BUSINESS_RULES.maxPlanTotalUnits) {
    workloadStatusEl.classList.add("workload-full");
  } else {
    workloadStatusEl.classList.remove("workload-full");
  }

  // Update quotation display
  const quote = calculateQuotation(selectedPlan);
  distinctCountLabelEl.textContent = "Distinct items: " + quote.distinctCount;
  quoteDistinctEl.textContent = String(quote.distinctCount);
  quoteSubtotalEl.textContent = formatMoney(quote.subtotal);
  quoteDiscountLabelEl.textContent =
    "Discount (" + BUSINESS_RULES.discountRatePercent + "%)";
  quoteDiscountEl.textContent = formatMoney(quote.discount);
  quoteServiceLabelEl.textContent =
    "Studio Service Charge (PKR " + BUSINESS_RULES.serviceChargePkr + ")";
  quoteServiceEl.textContent = formatMoney(quote.serviceCharge);
  quoteFinalTotalEl.textContent = formatMoney(quote.finalTotal);

  if (quote.distinctCount === 0) {
    discountStatusMsgEl.textContent =
      "Select at least " + BUSINESS_RULES.discountMinDistinctItems +
      " distinct services to unlock the " + BUSINESS_RULES.discountRatePercent + "% discount.";
  } else if (quote.distinctCount < BUSINESS_RULES.discountMinDistinctItems) {
    const remaining = BUSINESS_RULES.discountMinDistinctItems - quote.distinctCount;
    discountStatusMsgEl.textContent =
      "Add " + remaining + " more distinct service(s) to unlock the " +
      BUSINESS_RULES.discountRatePercent + "% discount.";
  } else {
    discountStatusMsgEl.textContent =
      BUSINESS_RULES.discountRatePercent + "% multi-service discount applied!";
  }

  if (hasCheckedBudget || budgetInputEl.value.trim() !== "") {
    evaluateBudgetAgainstPlan();
  }
}

/**
 * Clears all selected items after user confirmation via confirm().
 */
function handleClearPlan() {
  if (selectedPlan.length === 0) {
    showFeedback("Your plan is already empty.", "info");
    return;
  }

  const confirmed = confirm(
    "Are you sure you want to clear all selected services from your project plan?"
  );
  if (!confirmed) {
    return;
  }

  selectedPlan.splice(0, selectedPlan.length);
  showFeedback("Project plan cleared.", "info");
  renderPlanAndQuotation();
}

/**
 * Initializes the planner page, rule banner, category options, and event listeners.
 */
function initPlanner() {
  rulesSummaryEl.textContent =
    "Active Rules (Roll Digit R=" + BUSINESS_RULES.rollLastDigit + "): " +
    BUSINESS_RULES.discountRatePercent + "% discount on " +
    BUSINESS_RULES.discountMinDistinctItems + "+ distinct items, flat " +
    formatMoney(BUSINESS_RULES.serviceChargePkr) + " service charge per non-empty plan, " +
    "item cap min(capacity, " + BUSINESS_RULES.maxQuantityCap + "), and Studio Workload Cap of " +
    BUSINESS_RULES.maxPlanTotalUnits + " total units.";

  populateCategoryOptions();
  renderCatalogue();
  renderPlanAndQuotation();

  searchInputEl.addEventListener("input", renderCatalogue);
  categoryFilterEl.addEventListener("change", renderCatalogue);
  resetFiltersBtn.addEventListener("click", function () {
    searchInputEl.value = "";
    categoryFilterEl.value = "all";
    clearFeedback();
    renderCatalogue();
  });

  clearPlanBtn.addEventListener("click", handleClearPlan);

  checkBudgetBtn.addEventListener("click", function () {
    hasCheckedBudget = true;
    evaluateBudgetAgainstPlan();
  });

  budgetInputEl.addEventListener("input", function () {
    if (hasCheckedBudget || budgetInputEl.value.trim() !== "") {
      evaluateBudgetAgainstPlan();
    }
  });
}

initPlanner();
