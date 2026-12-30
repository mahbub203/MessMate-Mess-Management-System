/* ============================================================================
 * FILE: backend-server/business-services/memberMembershipHelper.js
 * WHAT THIS FILE DOES: Enforces the rule that a person can be an ordinary member of only one mess at a time, and validates member IDs on records.
 * CONNECTED TO: memberController.js, messController.js, joinRequestController.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Single-mess membership rule if you want users to join multiple messes.
 * ============================================================================ */

// services/memberService.js
// Finds members of a mess.

const { isValidObjectId } = require("mongoose");
const { Membership } = require("../database-models");
const httpError = require("../validation-and-helpers/httpErrorHelper");

// The membership of a user in a mess, or null
async function findMember(messId, userId) {
  if (!isValidObjectId(userId)) return null;
  return Membership.findOne({ mess: messId, user: userId });
}

// A person can be an ordinary member of only ONE mess at a time.
// Messes they manage do not count, so a manager can have many messes.
async function isMemberElsewhere(messId, userId) {
  return Boolean(await Membership.exists({ user: userId, role: "member", mess: { $ne: messId } }));
}

// Used before saving bazar, deposits and adjustments: the chosen person must be in the mess.
// When editing, the person already on the record is allowed even if they left the mess.
async function checkRecordUser(messId, userId, currentUserId) {
  if (currentUserId && String(currentUserId) === String(userId)) return;
  if (!(await findMember(messId, userId))) throw httpError(400, "Select a member of this mess.");
}

module.exports = { findMember, isMemberElsewhere, checkRecordUser };
