/* ============================================================================
 * FILE: backend-server/validation-and-helpers/httpErrorHelper.js
 * WHAT THIS FILE DOES: Tiny helper that creates an HTTP error with a status code (400, 401, 403, 404) and message.
 * CONNECTED TO: All backend controllers & middleware
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Usually does not need changes.
 * ============================================================================ */

// utils/httpError.js
// Makes an error with a status code. Usage: throw httpError(404, "Mess not found.");

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

module.exports = httpError;
