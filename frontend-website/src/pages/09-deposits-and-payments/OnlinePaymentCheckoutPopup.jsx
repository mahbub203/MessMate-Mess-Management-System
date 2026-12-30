/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/OnlinePaymentCheckoutPopup.jsx
 * WHAT THIS FILE DOES: Interactive Digital Payment Gateway popup (bKash, Nagad, Rocket, Visa/MasterCard) with live validation, OTP verification (demo OTP: 123456), instant verified receipt screen, and Receipt PDF / Print buttons.
 * CONNECTED TO: DepositsAndPaymentsPage.jsx, paymentApi.js, formValidationRules.js, pdfReportGenerator.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - GATEWAYS array (add/rename payment providers)
 *   - Demo OTP hint text or minimum amount (currently ৳10)
 *   - Success receipt wording
 * ============================================================================ */

// pages/Deposits/PaymentCheckoutModal.jsx
// Simulated instant digital payment gateway (bKash, Nagad, Rocket, Visa/MasterCard) with full field & OTP validation.

import { useState } from "react";
import { FiCheckCircle, FiDownload, FiLock, FiPrinter } from "react-icons/fi";
import { checkoutPayment } from "../../api-connections/paymentApi";
import FormField from "../../shared-components/FormInputField";
import Modal from "../../shared-components/PopupModalBox";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";
import { formatMoney, today } from "../../helpers/moneyAndDateFormat";
import { exportPaymentReceiptPdf } from "../../helpers/pdfReportGenerator";
import { amountProblem, cardProblems, phoneProblem } from "../../helpers/formValidationRules";

const GATEWAYS = [
  { id: "bKash", label: "bKash", badge: "Mobile Wallet" },
  { id: "Nagad", label: "Nagad", badge: "Mobile Wallet" },
  { id: "Rocket", label: "Rocket", badge: "Mobile Wallet" },
  { id: "Card", label: "Visa / MasterCard", badge: "Debit / Credit" },
];

const PaymentCheckoutModal = ({ defaultAmount = "", onClose, onSaved }) => {
  const { mess, messId } = useMess();
  const [form, setForm] = useState({
    method: "bKash",
    amount: defaultAmount ? Math.ceil(Number(defaultAmount)) : "",
    date: today(),
    senderAccount: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    otp: "",
    note: "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const isWallet = form.method !== "Card";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    const amtErr = amountProblem(form.amount, { min: 10, max: 500000 });
    if (amtErr) next.amount = amtErr;
    if (!form.date) next.date = "Select payment date.";

    if (isWallet) {
      const phErr = phoneProblem(form.senderAccount, `${form.method} wallet number`);
      if (phErr) next.senderAccount = phErr;
    } else {
      Object.assign(next, cardProblems(form));
    }

    if (!/^\d{6}$/.test(form.otp.trim())) {
      next.otp = "Enter the 6-digit OTP code (demo OTP: 123456).";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const result = await checkoutPayment(messId, form);
      showSuccess(result.message);
      setReceipt(result.payment);
      onSaved();
    } catch (err) {
      showError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (receipt) {
    return (
      <Modal title="Payment Successful" onClose={onClose}>
        <div className="rounded-lg border border-primary/30 bg-mint/50 p-4 text-center">
          <FiCheckCircle className="mx-auto mb-2 text-primary" size={34} />
          <div className="text-lg font-semibold text-dark">{formatMoney(receipt.amount)} Paid & Verified</div>
          <div className="mt-1 text-xs text-muted">Transaction ID: <strong className="text-dark">{receipt.trxId}</strong></div>
          <div className="mt-1 text-xs text-muted">{receipt.method} · {receipt.senderAccount}</div>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="btn btn-line"
            onClick={() => exportPaymentReceiptPdf({ mess, item: receipt, mode: "print" })}
          >
            <FiPrinter size={15} /> Print Receipt
          </button>
          <button
            type="button"
            className="btn btn-mint"
            onClick={() => exportPaymentReceiptPdf({ mess, item: receipt, mode: "download" })}
          >
            <FiDownload size={15} /> Download PDF
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Online Mess Payment Checkout" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="mb-3">
          <span className="field-label">Select Payment Gateway</span>
          <div className="grid grid-cols-2 gap-2">
            {GATEWAYS.map((gw) => (
              <button
                key={gw.id}
                type="button"
                onClick={() => {
                  setForm((prev) => ({ ...prev, method: gw.id }));
                  setErrors({});
                }}
                className={`rounded-md border px-3 py-2 text-left transition-colors ${
                  form.method === gw.id ? "border-primary bg-mint font-semibold text-dark" : "border-line bg-white hover:bg-sand"
                }`}
              >
                <div className="text-sm">{gw.label}</div>
                <div className="text-[11px] font-normal text-muted">{gw.badge}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <FormField
            label="Amount (৳)"
            type="number"
            name="amount"
            min="10"
            step="0.01"
            placeholder="e.g. 2500"
            value={form.amount}
            onChange={handleChange}
            error={errors.amount}
          />
          <FormField
            label="Date"
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            error={errors.date}
          />
        </div>

        {isWallet ? (
          <FormField
            label={`${form.method} Account Number`}
            name="senderAccount"
            placeholder="01712345678"
            maxLength={11}
            value={form.senderAccount}
            onChange={handleChange}
            error={errors.senderAccount}
            hint="11-digit Bangladesh mobile wallet number"
          />
        ) : (
          <>
            <FormField
              label="Card Number (16 digits)"
              name="cardNumber"
              placeholder="4532 0192 8374 4242"
              maxLength={19}
              value={form.cardNumber}
              onChange={handleChange}
              error={errors.cardNumber}
            />
            <div className="grid grid-cols-2 gap-2.5">
              <FormField
                label="Expiry (MM/YY)"
                name="expiry"
                placeholder="08/29"
                maxLength={5}
                value={form.expiry}
                onChange={handleChange}
                error={errors.expiry}
              />
              <FormField
                label="CVV"
                type="password"
                name="cvv"
                placeholder="123"
                maxLength={4}
                value={form.cvv}
                onChange={handleChange}
                error={errors.cvv}
              />
            </div>
          </>
        )}

        <FormField
          label="Gateway OTP Verification"
          name="otp"
          placeholder="123456"
          maxLength={6}
          value={form.otp}
          onChange={handleChange}
          error={errors.otp}
          hint="Use demo OTP 123456 to authorize instant deposit settlement."
        />

        <FormField
          label="Note"
          optional
          name="note"
          placeholder="e.g. December mess bill"
          value={form.note}
          onChange={handleChange}
        />

        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <FiLock size={13} /> Validated & Atomic Settlement
          </span>
          <div className="flex gap-2">
            <button type="button" className="btn btn-line" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Processing..." : `Pay ${form.amount ? formatMoney(Number(form.amount)) : "Now"}`}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};

export default PaymentCheckoutModal;
