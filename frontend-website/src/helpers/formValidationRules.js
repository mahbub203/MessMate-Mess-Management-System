/* ============================================================================
 * FILE: frontend-website/src/helpers/formValidationRules.js
 * WHAT THIS FILE DOES: ALL CLIENT-SIDE VALIDATION RULES: checks email, 11-digit BD mobile numbers (013–019), 16-digit card/expiry/CVV, TrxID (6–32 chars), amount bounds, and password strength rules before sending to server.
 * CONNECTED TO: Payment, Deposit, Bazar, Register, and Profile forms (mirrored on backend in inputValidationRules.js)
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Minimum/maximum allowed amounts
 *   - Error message wording shown in red under inputs
 *   - Password rules in PASSWORD_RULES
 * ============================================================================ */

// utils/validate.js - client-side validation rules mirrored on the server
export const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value || "").trim());
export const isPhoneBD = (value) => /^01[3-9]\d{8}$/.test((value || "").trim().replace(/[\s-]/g, ""));
export const isTrxId = (value) => /^[A-Za-z0-9_-]{6,32}$/.test((value || "").trim());

export function amountProblem(value, { min = 1, max = 500000 } = {}) {
  const num = Number(value);
  if (value === "" || value === null || value === undefined) return "Enter an amount.";
  if (!Number.isFinite(num) || num <= 0) return "Amount must be greater than zero.";
  if (num < min) return `Minimum amount is ৳${min}.`;
  if (num > max) return `Maximum amount is ৳${max.toLocaleString("en-BD")}.`;
  return "";
}

export function phoneProblem(value, label = "Mobile number") {
  if (!isPhoneBD(value)) return `${label} must be 11 digits starting with 013–019 (e.g. 01712345678).`;
  return "";
}

export function trxIdProblem(value) {
  if (!isTrxId(value)) return "Transaction ID must be 6–32 letters or numbers (no spaces).";
  return "";
}

export function cardProblems({ cardNumber, expiry, cvv }) {
  const errors = {};
  const digits = (cardNumber || "").replace(/[\s-]/g, "");
  if (!/^\d{16}$/.test(digits)) errors.cardNumber = "Enter a valid 16-digit card number.";
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((expiry || "").trim())) {
    errors.expiry = "Use MM/YY format (e.g. 08/29).";
  } else {
    const [mm, yy] = expiry.trim().split("/").map(Number);
    const now = new Date();
    if (2000 + yy < now.getFullYear() || (2000 + yy === now.getFullYear() && mm < now.getMonth() + 1)) {
      errors.expiry = "This card is expired.";
    }
  }
  if (!/^\d{3,4}$/.test((cvv || "").trim())) errors.cvv = "Enter 3 or 4 digit CVV.";
  return errors;
}

// ---------- Password rules (the same rules as on the server) ----------
export const PASSWORD_RULES = [
  { text: "8 to 72 characters", test: (value) => value.length >= 8 && value.length <= 72 },
  { text: "At least one letter", test: (value) => /[A-Za-z]/.test(value) },
  { text: "At least one number", test: (value) => /[0-9]/.test(value) },
];

// Returns a message for the first broken rule, or ""
export function passwordProblem(value) {
  const broken = PASSWORD_RULES.find((rule) => !rule.test(value));
  return broken ? `Password needs: ${broken.text.toLowerCase()}.` : "";
}
