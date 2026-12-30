/* ============================================================================
 * FILE: backend-server/feature-controllers/joinRequestController.js
 * WHAT THIS FILE DOES: Handles members submitting an invite code to join a mess, and managers approving or rejecting those requests.
 * CONNECTED TO: 03-my-messes/ and PendingJoinRequestsCard.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Approval/rejection messages sent in notifications.
 * ============================================================================ */

// controllers/joinRequestController.js
// Asking to join a mess, and the manager's approve / reject.

const { JoinRequest, Mess, Membership } = require("../database-models");
const httpError = require("../validation-and-helpers/httpErrorHelper");
const { text } = require("../validation-and-helpers/inputValidationRules");
const { findMember, isMemberElsewhere } = require("../business-services/memberMembershipHelper");
const { notifyUser } = require("../business-services/notificationSender");

// ---------- For the person who wants to join ----------

async function getMyRequests(req, res) {
  const requests = await JoinRequest.find({ user: req.user._id }).sort("-createdAt").populate("mess", "name");
  res.json(
    requests.map((item) => ({
      id: item._id, messName: item.mess?.name || "Deleted mess", status: item.status, createdAt: item.createdAt,
    }))
  );
}

// Creates a PENDING request. The user joins only after the manager approves it.
async function sendRequest(req, res) {
  const code = text(req.body.code).toUpperCase();
  if (!code) throw httpError(400, "Enter an invitation code.");
  const mess = await Mess.findOne({ inviteCode: code });
  if (!mess) throw httpError(404, "Invalid invitation code.");
  if (await findMember(mess._id, req.user._id)) {
    throw httpError(409, "You are already a member of this mess.");
  }
  if (await isMemberElsewhere(mess._id, req.user._id)) {
    throw httpError(409, "You are already a member of another mess. Leave it first to join this one.");
  }
  if (await JoinRequest.exists({ mess: mess._id, user: req.user._id, status: "pending" })) {
    throw httpError(409, "You already have a pending request for this mess.");
  }

  await JoinRequest.create({ mess: mess._id, user: req.user._id });
  const manager = await Membership.findOne({ mess: mess._id, role: "manager" });
  await notifyUser(manager.user, mess._id, {
    type: "Membership",
    title: "New membership request",
    message: `${req.user.name} wants to join ${mess.name}.`,
  });
  res.status(201).json({ message: "Request sent. Wait for the manager's approval." });
}

// ---------- For the manager ----------

async function getPendingRequests(req, res) {
  const requests = await JoinRequest.find({ mess: req.mess._id, status: "pending" })
    .sort("createdAt")
    .populate("user", "name email");
  res.json(
    requests.map((item) => ({
      id: item._id, name: item.user?.name, email: item.user?.email, createdAt: item.createdAt,
    }))
  );
}

async function answerRequest(req, res) {
  const { status } = req.body;
  if (!["approved", "rejected"].includes(status)) throw httpError(400, "Choose approve or reject.");

  // The person may have joined another mess while waiting. The request then stays pending.
  if (status === "approved") {
    const waiting = await JoinRequest.findOne({ _id: req.params.requestId, mess: req.mess._id, status: "pending" });
    if (waiting && (await isMemberElsewhere(req.mess._id, waiting.user))) {
      throw httpError(409, "This person is already a member of another mess. They must leave it first.");
    }
  }

  // Only a pending request can be answered, and only once
  const request = await JoinRequest.findOneAndUpdate(
    { _id: req.params.requestId, mess: req.mess._id, status: "pending" },
    { status }
  );
  if (!request) throw httpError(404, "This request was already answered.");

  if (status === "approved" && !(await findMember(req.mess._id, request.user))) {
    await Membership.create({ mess: req.mess._id, user: request.user });
  }
  await notifyUser(request.user, req.mess._id, {
    type: "Membership",
    title: `Membership ${status}`,
    message: `Your request to join ${req.mess.name} was ${status}.`,
  });
  res.json({ message: `Request ${status}.` });
}

module.exports = { getMyRequests, sendRequest, getPendingRequests, answerRequest };
