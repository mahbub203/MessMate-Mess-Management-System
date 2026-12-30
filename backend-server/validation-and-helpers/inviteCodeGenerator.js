/* ============================================================================
 * FILE: backend-server/validation-and-helpers/inviteCodeGenerator.js
 * WHAT THIS FILE DOES: Generates random 8-character uppercase mess invitation codes (like GREEN888).
 * CONNECTED TO: messController.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Invite code length or allowed characters.
 * ============================================================================ */

// utils/randomCode.js
// Random codes for invitations and temporary passwords.
// Letters and numbers that look alike (O/0, I/1) are left out.

const crypto = require("crypto");

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode(length = 8) {
  let code = "";
  for (let i = 0; i < length; i++) code += LETTERS[crypto.randomInt(LETTERS.length)];
  return code;
}

module.exports = randomCode;
