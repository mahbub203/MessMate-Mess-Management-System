/* ============================================================================
 * FILE: backend-server/feature-controllers/paymentController.js
 * WHAT THIS FILE DOES: Handles Online Payment Gateway Checkout (bKash, Nagad, Rocket, Card with OTP check & atomic deposit credit) AND Manual TrxID submission CRUD + Manager Approve/Reject.
 * CONNECTED TO: 09-deposits-and-payments/ (OnlinePaymentCheckoutPopup, ManualTrxIdPaymentPopup, PaymentTransactionsTable)
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - DEMO_OTP constant (currently '123456') for gateway testing
 *   - GATEWAY_METHODS list or minimum payment amount (currently ৳10)
 *   - Generated Transaction ID prefix ('MM-...')
 * ============================================================================ */

// controllers/paymentController.js
// Digital payment gateway checkouts and manual TrxID payment submissions with CRUD + manager verification.

const crypto = require("crypto");
const { Payment, Deposit, Membership } = require("../database-models");
const { PAYMENT_METHODS } = require("../database-models/DepositModel");
const httpError = require("../validation-and-helpers/httpErrorHelper");
const {
  text,
  checkMonth,
  checkDate,
  checkAmount,
  checkPhoneBD,
  checkTrxId,
  checkCardInput,
} = require("../validation-and-helpers/inputValidationRules");
const { inMonth } = require("../business-services/monthlyMealCalculation");
const { notifyUser } = require("../business-services/notificationSender");

const GATEWAY_METHODS = ["bKash", "Nagad", "Rocket", "Card"];
const WALLET_METHODS = ["bKash", "Nagad", "Rocket"];
const DEMO_OTP = "123456";

function money(amount) {
  return `৳${Number(amount).toLocaleString("en-BD")}`;
}

function generateGatewayTrxId(method) {
  const prefix = method.slice(0, 2).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `MM-${prefix}-${stamp}${rand}`;
}

async function getManagerId(messId) {
  const manager = await Membership.findOne({ mess: messId, role: "manager" }).lean();
  return manager?.user || null;
}

async function ensureUniqueTrxId(messId, trxId, excludePaymentId = null) {
  const paymentQuery = { mess: messId, trxId };
  if (excludePaymentId) paymentQuery._id = { $ne: excludePaymentId };

  const [existingPayment, existingDeposit] = await Promise.all([
    Payment.findOne(paymentQuery).lean(),
    Deposit.findOne({ mess: messId, reference: trxId }).lean(),
  ]);
  if (existingPayment || existingDeposit) {
    throw httpError(400, `Transaction ID "${trxId}" has already been recorded in this mess.`);
  }
}

function formatPayment(item) {
  return {
    id: item._id,
    userId: item.user?._id || item.user,
    name: item.user?.name || "Unknown",
    depositId: item.deposit,
    amount: item.amount,
    date: item.date,
    method: item.method,
    mode: item.mode,
    senderAccount: item.senderAccount,
    trxId: item.trxId,
    status: item.status,
    note: item.note,
    reviewNote: item.reviewNote,
    createdAt: item.createdAt,
  };
}

// ---------- Read (List payments for month) ----------

async function getPayments(req, res) {
  const filter = { mess: req.mess._id, date: inMonth(checkMonth(req.query.month)) };
  if (!req.isManager) filter.user = req.user._id;

  const list = await Payment.find(filter)
    .sort("-date -createdAt -_id")
    .populate("user", "name");

  res.json(list.map(formatPayment));
}

// ---------- Instant Digital Gateway Checkout ----------

async function checkoutPayment(req, res) {
  const { method, otp } = req.body;
  if (!GATEWAY_METHODS.includes(method)) {
    throw httpError(400, "Select a supported online payment gateway (bKash, Nagad, Rocket, or Card).");
  }
  const amount = checkAmount(req.body.amount, { min: 10, max: 500000 });
  const date = checkDate(req.body.date);
  const note = text(req.body.note).slice(0, 200);

  let senderAccount = "";
  if (WALLET_METHODS.includes(method)) {
    senderAccount = checkPhoneBD(req.body.senderAccount, `${method} wallet number`);
  } else if (method === "Card") {
    senderAccount = checkCardInput({
      cardNumber: req.body.cardNumber,
      expiry: req.body.expiry,
      cvv: req.body.cvv,
    });
  }

  if (text(otp) !== DEMO_OTP) {
    throw httpError(400, `Invalid OTP verification code. Use ${DEMO_OTP} for demo gateway verification.`);
  }

  const trxId = generateGatewayTrxId(method);

  const deposit = await Deposit.create({
    mess: req.mess._id,
    user: req.user._id,
    amount,
    date,
    method,
    reference: trxId,
  });

  let payment;
  try {
    payment = await Payment.create({
      mess: req.mess._id,
      user: req.user._id,
      deposit: deposit._id,
      amount,
      date,
      method,
      mode: "gateway",
      senderAccount,
      trxId,
      status: "Verified",
      note: note || `Online ${method} gateway payment`,
      reviewedBy: req.user._id,
    });
  } catch (err) {
    // Roll back deposit if payment creation failed so both records stay atomic
    await Deposit.findByIdAndDelete(deposit._id);
    throw err;
  }

  await notifyUser(req.user._id, req.mess._id, {
    type: "Deposit",
    title: "Payment receipt confirmed",
    message: `Your ${method} payment of ${money(amount)} (TrxID: ${trxId}) is verified and added to deposits.`,
  });

  const managerId = await getManagerId(req.mess._id);
  if (managerId && String(managerId) !== String(req.user._id)) {
    await notifyUser(managerId, req.mess._id, {
      type: "Deposit",
      title: "Online payment received",
      message: `${req.user.name} paid ${money(amount)} via ${method} (TrxID: ${trxId}).`,
    });
  }

  await payment.populate("user", "name");
  res.status(201).json({
    message: "Payment verified and credited to your mess balance.",
    payment: formatPayment(payment),
  });
}

// ---------- Manual Payment Submission (CRUD: Create & Update) ----------

function readManualForm(body) {
  const method = body.method;
  if (!PAYMENT_METHODS.includes(method)) throw httpError(400, "Select a valid payment method.");
  const amount = checkAmount(body.amount, { min: 10, max: 500000 });
  const date = checkDate(body.date);
  const trxId = checkTrxId(body.trxId);
  const note = text(body.note).slice(0, 200);

  let senderAccount = text(body.senderAccount).slice(0, 40);
  if (WALLET_METHODS.includes(method)) {
    senderAccount = checkPhoneBD(body.senderAccount, `${method} sender number`);
  } else if (method === "Bank" && senderAccount.length < 4) {
    throw httpError(400, "Enter the sender bank account or slip number (at least 4 characters).");
  }

  return { method, amount, date, trxId, senderAccount, note };
}

async function submitManualPayment(req, res) {
  const form = readManualForm(req.body);
  await ensureUniqueTrxId(req.mess._id, form.trxId);

  const payment = await Payment.create({
    ...form,
    mess: req.mess._id,
    user: req.user._id,
    mode: "manual",
    status: "Pending",
  });

  const managerId = await getManagerId(req.mess._id);
  if (managerId && String(managerId) !== String(req.user._id)) {
    await notifyUser(managerId, req.mess._id, {
      type: "Deposit",
      title: "Payment verification needed",
      message: `${req.user.name} submitted a ${form.method} payment of ${money(form.amount)} (TrxID: ${form.trxId}).`,
    });
  }

  await payment.populate("user", "name");
  res.status(201).json({
    message: "Payment submitted for manager verification.",
    payment: formatPayment(payment),
  });
}

async function updateManualPayment(req, res) {
  const item = await Payment.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Payment transaction not found.");
  if (item.status !== "Pending") {
    throw httpError(400, "Only pending payment submissions can be edited.");
  }
  const isOwner = String(item.user) === String(req.user._id);
  if (!isOwner && !req.isManager) {
    throw httpError(403, "You can only edit your own pending payment.");
  }

  const form = readManualForm(req.body);
  await ensureUniqueTrxId(req.mess._id, form.trxId, item._id);

  await item.set(form).save();
  await item.populate("user", "name");
  res.json({ message: "Pending payment updated.", payment: formatPayment(item) });
}

// ---------- Manager Verification (Approve / Reject) ----------

async function reviewPayment(req, res) {
  const item = await Payment.findOne({ _id: req.params.id, mess: req.mess._id }).populate("user", "name");
  if (!item) throw httpError(404, "Payment transaction not found.");
  if (item.status !== "Pending") {
    throw httpError(400, "This payment has already been reviewed.");
  }

  const action = text(req.body.action);
  const reviewNote = text(req.body.reviewNote).slice(0, 200);
  if (!["approve", "reject"].includes(action)) {
    throw httpError(400, "Choose approve or reject.");
  }

  if (action === "approve") {
    const deposit = await Deposit.create({
      mess: req.mess._id,
      user: item.user._id,
      amount: item.amount,
      date: item.date,
      method: item.method,
      reference: item.trxId,
    });

    item.status = "Verified";
    item.deposit = deposit._id;
    item.reviewNote = reviewNote || "Verified by manager";
    item.reviewedBy = req.user._id;
    await item.save();

    await notifyUser(item.user._id, req.mess._id, {
      type: "Deposit",
      title: "Payment approved",
      message: `Your ${item.method} payment of ${money(item.amount)} (TrxID: ${item.trxId}) was approved and added to deposits.`,
    });

    return res.json({ message: "Payment approved and credited to deposits.", payment: formatPayment(item) });
  }

  if (!reviewNote) {
    throw httpError(400, "Enter a reason when rejecting a payment.");
  }
  item.status = "Rejected";
  item.reviewNote = reviewNote;
  item.reviewedBy = req.user._id;
  await item.save();

  await notifyUser(item.user._id, req.mess._id, {
    type: "Deposit",
    title: "Payment rejected",
    message: `Your ${item.method} payment (${item.trxId}) was rejected: ${reviewNote}`,
  });

  res.json({ message: "Payment marked as rejected.", payment: formatPayment(item) });
}

// ---------- Delete Payment (CRUD: Delete) ----------

async function deletePayment(req, res) {
  const item = await Payment.findOne({ _id: req.params.id, mess: req.mess._id });
  if (!item) throw httpError(404, "Payment transaction not found.");

  const isOwner = String(item.user) === String(req.user._id);
  if (!req.isManager && !isOwner) {
    throw httpError(403, "You do not have permission to delete this payment.");
  }
  if (!req.isManager && item.status === "Verified") {
    throw httpError(403, "Verified payments can only be removed by the manager.");
  }

  if (item.status === "Verified" && item.deposit) {
    await Deposit.findOneAndDelete({ _id: item.deposit, mess: req.mess._id });
  }

  await item.deleteOne();
  res.json({ message: "Payment transaction deleted." });
}

module.exports = {
  getPayments,
  checkoutPayment,
  submitManualPayment,
  updateManualPayment,
  reviewPayment,
  deletePayment,
};
