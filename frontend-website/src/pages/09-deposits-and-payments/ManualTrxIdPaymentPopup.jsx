/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/ManualTrxIdPaymentPopup.jsx
 * WHAT THIS FILE DOES: Popup for members to submit or edit a manual bKash/Nagad/Rocket/Bank/Cash payment TrxID for Manager verification.
 * CONNECTED TO: DepositsAndPaymentsPage.jsx, paymentApi.js, formValidationRules.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Allowed payment methods list (METHODS) or field placeholders.
 * ============================================================================ */

// pages/Deposits/ManualPaymentModal.jsx
// Submit or edit a manual TrxID payment claim (bKash / Nagad / Rocket / Bank / Cash) for manager verification.

import { useState } from "react";
import { submitManualPayment, updateManualPayment } from "../../api-connections/paymentApi";
import FormField from "../../shared-components/FormInputField";
import Modal, { ModalActions } from "../../shared-components/PopupModalBox";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";
import { today } from "../../helpers/moneyAndDateFormat";
import { amountProblem, phoneProblem, trxIdProblem } from "../../helpers/formValidationRules";

const METHODS = ["bKash", "Nagad", "Rocket", "Bank", "Cash"];
const WALLET_METHODS = ["bKash", "Nagad", "Rocket"];

const ManualPaymentModal = ({ item = {}, onClose, onSaved }) => {
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  const [form, setForm] = useState({
    method: item.method || "bKash",
    amount: item.amount || "",
    date: item.date || today(),
    senderAccount: item.senderAccount || "",
    trxId: item.trxId || "",
    note: item.note || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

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

    if (WALLET_METHODS.includes(form.method)) {
      const phErr = phoneProblem(form.senderAccount, `${form.method} sender number`);
      if (phErr) next.senderAccount = phErr;
    } else if (form.method === "Bank" && form.senderAccount.trim().length < 4) {
      next.senderAccount = "Enter bank account / deposit slip number (min 4 chars).";
    }

    const trxErr = trxIdProblem(form.trxId);
    if (trxErr) next.trxId = trxErr;

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const result = isEdit
        ? await updateManualPayment(messId, item.id, form)
        : await submitManualPayment(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit Payment Submission" : "Submit Payment TrxID"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid grid-cols-2 gap-2.5">
          <FormField label="Method" as="select" name="method" value={form.method} onChange={handleChange}>
            {METHODS.map((m) => <option key={m}>{m}</option>)}
          </FormField>
          <FormField
            label="Amount (৳)"
            type="number"
            name="amount"
            min="10"
            step="0.01"
            value={form.amount}
            onChange={handleChange}
            error={errors.amount}
          />
        </div>

        <FormField label="Payment Date" type="date" name="date" value={form.date} onChange={handleChange} error={errors.date} />

        <FormField
          label={WALLET_METHODS.includes(form.method) ? `${form.method} Sender Number` : "Sender Account / Slip"}
          optional={form.method === "Cash"}
          name="senderAccount"
          placeholder={WALLET_METHODS.includes(form.method) ? "01712345678" : "Account or slip ref"}
          value={form.senderAccount}
          onChange={handleChange}
          error={errors.senderAccount}
        />

        <FormField
          label="Transaction ID (TrxID)"
          name="trxId"
          placeholder="e.g. BKS98472KL"
          value={form.trxId}
          onChange={handleChange}
          error={errors.trxId}
          hint="6–32 letters/numbers; checked for duplicates automatically."
        />

        <FormField
          label="Note"
          optional
          name="note"
          placeholder="Optional note for the manager"
          value={form.note}
          onChange={handleChange}
        />

        <ModalActions onClose={onClose} saving={saving} submitText={isEdit ? "Update Payment" : "Submit for Approval"} />
      </form>
    </Modal>
  );
};

export default ManualPaymentModal;
