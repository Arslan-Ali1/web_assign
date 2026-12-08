/**
 * Project Inquiry Form Validation & Summary Logic (Page 3)
 * Uses addEventListener() and safe textContent updates.
 */

const MAX_COMMENT_LENGTH = 200;

const inquiryForm = document.getElementById("inquiry-form");
const fullNameEl = document.getElementById("full-name");
const emailEl = document.getElementById("email");
const ageEl = document.getElementById("age");
const preferredDateEl = document.getElementById("preferred-date");
const projectScopeEl = document.getElementById("project-scope");
const commentsEl = document.getElementById("comments");
const charCountEl = document.getElementById("char-count");

const errorFullNameEl = document.getElementById("error-full-name");
const errorEmailEl = document.getElementById("error-email");
const errorAgeEl = document.getElementById("error-age");
const errorDateEl = document.getElementById("error-preferred-date");
const errorScopeEl = document.getElementById("error-project-scope");
const errorModeEl = document.getElementById("error-contact-mode");
const errorDeliverablesEl = document.getElementById("error-deliverables");
const errorCommentsEl = document.getElementById("error-comments");

const confirmationSummaryEl = document.getElementById("confirmation-summary");
const sumNameEl = document.getElementById("sum-name");
const sumEmailEl = document.getElementById("sum-email");
const sumAgeEl = document.getElementById("sum-age");
const sumDateEl = document.getElementById("sum-date");
const sumScopeEl = document.getElementById("sum-scope");
const sumModeEl = document.getElementById("sum-mode");
const sumDeliverablesEl = document.getElementById("sum-deliverables");
const sumCommentsEl = document.getElementById("sum-comments");

/**
 * Sets or clears an inline validation error beside a control.
 * @param {HTMLElement | null} controlEl
 * @param {HTMLElement} errorEl
 * @param {string} message
 */
function setFieldError(controlEl, errorEl, message) {
  errorEl.textContent = message;
  if (controlEl) {
    if (message !== "") {
      controlEl.classList.add("is-invalid");
    } else {
      controlEl.classList.remove("is-invalid");
    }
  }
}

/**
 * Validates email format against standard local@domain.tld structure.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailPattern.test(email);
}

/**
 * Validates that a YYYY-MM-DD date string is not earlier than today.
 * @param {string} dateString
 * @returns {boolean}
 */
function isDateTodayOrFuture(dateString) {
  const parts = dateString.split("-");
  if (parts.length !== 3) {
    return false;
  }

  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);

  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return false;
  }

  const selectedDate = new Date(year, month - 1, day);
  if (
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() !== month - 1 ||
    selectedDate.getDate() !== day
  ) {
    return false;
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return selectedDate.getTime() >= today.getTime();
}

/**
 * Updates live comment character count and enforces the 200-character cap.
 */
function updateCharacterCount() {
  if (commentsEl.value.length > MAX_COMMENT_LENGTH) {
    commentsEl.value = commentsEl.value.slice(0, MAX_COMMENT_LENGTH);
  }

  const length = commentsEl.value.length;
  charCountEl.textContent = length + " / " + MAX_COMMENT_LENGTH + " characters";

  if (length >= 180) {
    charCountEl.style.color = "#a61d24";
  } else {
    charCountEl.style.color = "#5b6770";
  }
}

/**
 * Clears all inline validation error messages and styling.
 */
function clearAllErrors() {
  setFieldError(fullNameEl, errorFullNameEl, "");
  setFieldError(emailEl, errorEmailEl, "");
  setFieldError(ageEl, errorAgeEl, "");
  setFieldError(preferredDateEl, errorDateEl, "");
  setFieldError(projectScopeEl, errorScopeEl, "");
  setFieldError(document.getElementById("contact-mode-fieldset"), errorModeEl, "");
  setFieldError(document.getElementById("deliverables-fieldset"), errorDeliverablesEl, "");
  setFieldError(commentsEl, errorCommentsEl, "");
}

/**
 * Validates all inquiry form fields and returns either { valid: false }
 * or { valid: true, data: ... }.
 */
function validateForm() {
  clearAllErrors();
  let isFormValid = true;

  // 1. Full name (reject empty or whitespace-only names)
  const fullName = fullNameEl.value.trim();
  if (fullName === "") {
    setFieldError(fullNameEl, errorFullNameEl, "Please enter your full name (cannot be spaces only).");
    isFormValid = false;
  }

  // 2. Email
  const email = emailEl.value.trim();
  if (email === "") {
    setFieldError(emailEl, errorEmailEl, "Email address is required.");
    isFormValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(emailEl, errorEmailEl, "Please enter a valid email address (e.g. name@domain.com).");
    isFormValid = false;
  }

  // 3. Age (16 to 65 inclusive)
  const rawAge = ageEl.value.trim();
  let parsedAge = NaN;
  try {
    if (rawAge === "") {
      throw new Error("Age is required.");
    }
    parsedAge = Number(rawAge);
    if (Number.isNaN(parsedAge) || !Number.isInteger(parsedAge)) {
      throw new Error("Age must be a whole number.");
    }
    if (parsedAge < 16 || parsedAge > 65) {
      throw new Error("Age must be between 16 and 65 inclusive.");
    }
  } catch (error) {
    setFieldError(ageEl, errorAgeEl, error.message);
    isFormValid = false;
  }

  // 4. Preferred date (today or later)
  const preferredDate = preferredDateEl.value.trim();
  if (preferredDate === "") {
    setFieldError(preferredDateEl, errorDateEl, "Please choose a preferred start date.");
    isFormValid = false;
  } else if (!isDateTodayOrFuture(preferredDate)) {
    setFieldError(preferredDateEl, errorDateEl, "Preferred start date cannot be earlier than today.");
    isFormValid = false;
  }

  // 5. Topic dropdown
  const projectScope = projectScopeEl.value;
  if (projectScope === "") {
    setFieldError(projectScopeEl, errorScopeEl, "Please select a project type.");
    isFormValid = false;
  }

  // 6. Radio selection
  const selectedModeInput = document.querySelector('input[name="contactMode"]:checked');
  const contactMode = selectedModeInput ? selectedModeInput.value : "";
  if (contactMode === "") {
    setFieldError(
      document.getElementById("contact-mode-fieldset"),
      errorModeEl,
      "Please select a preferred communication method."
    );
    isFormValid = false;
  }

  // 7. Checkboxes (at least one)
  const checkedDeliverables = document.querySelectorAll('input[name="deliverables"]:checked');
  const deliverablesList = [];
  for (let i = 0; i < checkedDeliverables.length; i++) {
    deliverablesList.push(checkedDeliverables[i].value);
  }
  if (deliverablesList.length === 0) {
    setFieldError(
      document.getElementById("deliverables-fieldset"),
      errorDeliverablesEl,
      "Please select at least one requested deliverable."
    );
    isFormValid = false;
  }

  // 8. Comments length check
  const comments = commentsEl.value.trim();
  if (commentsEl.value.length > MAX_COMMENT_LENGTH) {
    setFieldError(
      commentsEl,
      errorCommentsEl,
      "Comments must not exceed " + MAX_COMMENT_LENGTH + " characters."
    );
    isFormValid = false;
  }

  if (!isFormValid) {
    confirmationSummaryEl.classList.add("hidden");
    return { valid: false, data: null };
  }

  return {
    valid: true,
    data: {
      fullName: fullName,
      email: email,
      age: parsedAge,
      preferredDate: preferredDate,
      projectScope: projectScope,
      contactMode: contactMode,
      deliverables: deliverablesList.join(", "),
      comments: comments !== "" ? comments : "None provided"
    }
  };
}

/**
 * Displays the validated submission summary safely using textContent.
 * @param {object} data
 */
function renderConfirmationSummary(data) {
  sumNameEl.textContent = data.fullName;
  sumEmailEl.textContent = data.email;
  sumAgeEl.textContent = String(data.age);
  sumDateEl.textContent = data.preferredDate;
  sumScopeEl.textContent = data.projectScope;
  sumModeEl.textContent = data.contactMode;
  sumDeliverablesEl.textContent = data.deliverables;
  sumCommentsEl.textContent = data.comments;

  confirmationSummaryEl.classList.remove("hidden");
  console.log("Valid inquiry submitted:", data);
}

inquiryForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const result = validateForm();
  if (result.valid) {
    renderConfirmationSummary(result.data);
  }
});

inquiryForm.addEventListener("reset", function () {
  // Defer reading reset control values until the browser completes native form reset
  setTimeout(function () {
    clearAllErrors();
    confirmationSummaryEl.classList.add("hidden");
    updateCharacterCount();
  }, 0);
});

commentsEl.addEventListener("input", updateCharacterCount);

updateCharacterCount();
