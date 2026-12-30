/* ============================================================================
 * FILE: backend-server/feature-controllers/messController.js
 * WHAT THIS FILE DOES: Handles creating a mess, viewing mess summary & months, updating/deleting mess, invite codes, transferring manager role, and leaving a mess.
 * CONNECTED TO: 03-my-messes/, 04-dashboard/, and 14-mess-settings/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Mess creation/update rules and response messages.
 * ============================================================================ */

// controllers/messController.js
// Create, open, edit and delete a mess. Invitation code, ownership and leaving.

const models = require("../database-models");
const httpError = require("../validation-and-helpers/httpErrorHelper");
const randomCode = require("../validation-and-helpers/inviteCodeGenerator");
const { text, checkMonth } = require("../validation-and-helpers/inputValidationRules");
const { findMember, isMemberElsewhere } = require("../business-services/memberMembershipHelper");
const { calculateMonth } = require("../business-services/monthlyMealCalculation");
const { freeComingDays } = require("../business-services/bazarScheduleHelper");

const { Mess, Membership } = models;

// ---------- Helpers ----------

// A new invitation code that no other mess uses
async function newInviteCode() {
  let code = randomCode();
  while (await Mess.exists({ inviteCode: code })) code = randomCode();
  return code;
}

// Reads and checks the mess form
function readMessForm(body) {
  const form = { name: text(body.name), address: text(body.address), description: text(body.description) };
  if (!form.name || !form.address) throw httpError(400, "Mess name and address are required.");
  return form;
}

// ---------- My messes ----------

async function getMyMesses(req, res) {
  const memberships = await Membership.find({ user: req.user._id }).sort("joinedAt").populate("mess");
  res.json(
    memberships
      .filter((item) => item.mess)
      .map((item) => ({
        id: item.mess._id, name: item.mess.name, address: item.mess.address, role: item.role,
      }))
  );
}

// The creator becomes the manager
async function createMess(req, res) {
  const form = readMessForm(req.body);
  const mess = await Mess.create({ ...form, inviteCode: await newInviteCode(), createdBy: req.user._id });
  await Membership.create({ mess: mess._id, user: req.user._id, role: "manager" });
  res.status(201).json({ id: mess._id, name: mess.name, inviteCode: mess.inviteCode });
}

// ---------- One mess ----------

async function getMess(req, res) {
  const manager = await Membership.findOne({ mess: req.mess._id, role: "manager" }).populate("user", "name");
  res.json({
    id: req.mess._id,
    name: req.mess.name,
    address: req.mess.address,
    description: req.mess.description,
    managerName: manager?.user?.name || "-",
    role: req.membership.role,
    inviteCode: req.isManager ? req.mess.inviteCode : undefined, // only for the manager
  });
}

async function updateMess(req, res) {
  req.mess.set(readMessForm(req.body));
  await req.mess.save();
  res.json({ message: "Mess information saved." });
}

// Deletes the mess and everything that belongs to it
async function deleteMess(req, res) {
  const { JoinRequest, Meal, Bazar, Schedule, Deposit, Adjustment, Poll, Notification } = models;
  const filter = { mess: req.mess._id };
  const collections = [JoinRequest, Meal, Bazar, Schedule, Deposit, Adjustment, Poll, Notification, Membership];
  await Promise.all(collections.map((model) => model.deleteMany(filter)));
  await req.mess.deleteOne();
  res.json({ message: "Mess deleted." });
}

// ---------- Month numbers (used by many pages) ----------

async function getSummary(req, res) {
  res.json(await calculateMonth(req.mess._id, checkMonth(req.query.month)));
}

// Every month from the first record to the last one, for the month selector
async function getMonths(req, res) {
  const recordModels = [models.Meal, models.Bazar, models.Deposit, models.Adjustment];
  const dates = [];
  for (const model of recordModels) {
    const first = await model.findOne({ mess: req.mess._id }).sort("date").lean();
    const last = await model.findOne({ mess: req.mess._id }).sort("-date").lean();
    if (first) dates.push(first.date, last.date);
  }
  dates.sort();
  res.json(dates.length ? { first: dates[0].slice(0, 7), last: dates.at(-1).slice(0, 7) } : {});
}

// ---------- Invitation code ----------

async function regenerateInvite(req, res) {
  req.mess.inviteCode = await newInviteCode();
  await req.mess.save();
  res.json({ inviteCode: req.mess.inviteCode });
}

async function revokeInvite(req, res) {
  req.mess.inviteCode = null;
  await req.mess.save();
  res.json({ inviteCode: null });
}

// ---------- Ownership ----------

// A mess has exactly one manager, so the two roles are swapped
async function transferOwnership(req, res) {
  const newManager = await findMember(req.mess._id, req.body.userId);
  if (!newManager || newManager.role === "manager") {
    throw httpError(400, "Select another member of this mess.");
  }

  // The old manager becomes an ordinary member here, so they cannot be a member of another mess
  if (await isMemberElsewhere(req.mess._id, req.user._id)) {
    throw httpError(409, "You are already a member of another mess. Leave it before you transfer this one.");
  }

  // First step down, then promote: the database never allows two managers
  await Membership.updateOne({ _id: req.membership._id }, { role: "member" });
  const promoted = await Membership.updateOne({ _id: newManager._id }, { role: "manager" });
  if (promoted.matchedCount === 0) {
    // The chosen member left at the same moment: undo, so the mess keeps a manager
    await Membership.updateOne({ _id: req.membership._id }, { role: "manager" });
    throw httpError(400, "This member is no longer in the mess.");
  }
  res.json({ message: "Ownership transferred." });
}

// Only ordinary members can leave
async function leaveMess(req, res) {
  if (req.isManager) {
    throw httpError(400, "You are the manager. Transfer ownership or delete the mess first.");
  }
  await req.membership.deleteOne();
  await freeComingDays(req.mess._id, req.user._id);
  res.json({ message: "You left the mess." });
}

module.exports = {
  getMyMesses, createMess, getMess, updateMess, deleteMess, getSummary, getMonths,
  regenerateInvite, revokeInvite, transferOwnership, leaveMess,
};
