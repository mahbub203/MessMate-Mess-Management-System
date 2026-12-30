/* ============================================================================
 * FILE: backend-server/validation-and-helpers/inputValidationRules.js
 * WHAT THIS FILE DOES: ALL SERVER-SIDE VALIDATION RULES: checks email format, valid calendar dates, amount min/max (৳1–৳500,000), 11-digit BD mobile numbers (013–019), 16-digit card/expiry/CVV, alphanumeric TrxID (6–32 chars), and password strength.
 * CONNECTED TO: Every backend controller (mirrored in frontend-website/src/helpers/formValidationRules.js)
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Amount limits (min/max in checkAmount)
 *   - Phone number pattern (isPhoneBD)
 *   - Transaction ID length/pattern (isTrxId)
 *   - Password minimum length or complexity rules (passwordProblem)
 * ============================================================================ */

// utils/validate.js
// Input validation helpers used across controllers.

const httpError = require("./httpErrorHelper");

// Always returns trimmed text. Objects and arrays become "" (stops unsafe MongoDB queries).
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

// "2026-12" is a month
function isMonth(value) {
  return typeof value === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
}

// "2026-12-09" is a date, "2026-02-31" is not
function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Valid 11-digit Bangladesh mobile wallet / phone number: 013xxxxxxxx - 019xxxxxxxx
function isPhoneBD(value) {
  return /^01[3-9]\d{8}$/.test(text(value));
}

// Alphanumeric transaction ID (6 to 32 chars, letters/digits/hyphen/underscore)
function isTrxId(value) {
  return /^[A-Za-z0-9_-]{6,32}$/.test(text(value));
}

// ---------- Checks that stop the request with a 400 error ----------

function checkMonth(value) {
  if (!isMonth(value)) throw httpError(400, "Select a valid month.");
  return value;
}

function checkDate(value) {
  if (!isDate(value)) throw httpError(400, "Select a valid date.");
  return value;
}

function checkAmount(value, { min = 0.01, max = 500000 } = {}) {
  const amount = Number(value);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw httpError(400, "Amount must be more than zero.");
  }
  if (amount < min) {
    throw httpError(400, `Amount must be at least ৳${min}.`);
  }
  if (amount > max) {
    throw httpError(400, `Amount cannot exceed ৳${max.toLocaleString("en-BD")}.`);
  }
  return Math.round(amount * 100) / 100;
}

function checkPhoneBD(value, label = "Mobile number") {
  const cleaned = text(value).replace(/[\s-]/g, "");
  if (!isPhoneBD(cleaned)) {
    throw httpError(400, `${label} must be a valid 11-digit BD number (e.g. 01712345678).`);
  }
  return cleaned;
}

function checkTrxId(value) {
  const cleaned = text(value).toUpperCase();
  if (!isTrxId(cleaned)) {
    throw httpError(400, "Transaction ID must be 6 to 32 letters or numbers (no spaces).");
  }
  return cleaned;
}

function checkCardInput({ cardNumber, expiry, cvv }) {
  const digits = text(cardNumber).replace(/[\s-]/g, "");
  if (!/^\d{16}$/.test(digits)) {
    throw httpError(400, "Card number must be exactly 16 digits.");
  }
  const exp = text(expiry);
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp)) {
    throw httpError(400, "Card expiry must be in MM/YY format.");
  }
  const [mm, yy] = exp.split("/").map(Number);
  const now = new Date();
  const expYear = 2000 + yy;
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (expYear < currentYear || (expYear === currentYear && mm < currentMonth)) {
    throw httpError(400, "This card has expired.");
  }
  const cvvText = text(cvv);
  if (!/^\d{3,4}$/.test(cvvText)) {
    throw httpError(400, "CVV must be 3 or 4 digits.");
  }
  return `**** **** **** ${digits.slice(-4)}`;
}

// ---------- Password rules (the client has the same rules in utils/validate.js) ----------

// Returns the first broken rule, or "" when the password is fine
function passwordProblem(value) {
  if (typeof value !== "string" || value.length < 8) return "Password must be at least 8 characters.";
  if (value.length > 72) return "Password must be at most 72 characters."; // bcrypt uses only 72
  if (!/[A-Za-z]/.test(value)) return "Password must contain at least one letter.";
  if (!/[0-9]/.test(value)) return "Password must contain at least one number.";
  return "";
}

function checkPassword(value) {
  const problem = passwordProblem(value);
  if (problem) throw httpError(400, problem);
  return value;
}

module.exports = {
  text,
  isEmail,
  isMonth,
  isDate,
  isPhoneBD,
  isTrxId,
  checkMonth,
  checkDate,
  checkAmount,
  checkPhoneBD,
  checkTrxId,
  checkCardInput,
  checkPassword,
  passwordProblem,
};
