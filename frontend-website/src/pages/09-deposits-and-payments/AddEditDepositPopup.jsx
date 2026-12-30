/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/AddEditDepositPopup.jsx
 * WHAT THIS FILE DOES: Manager popup to manually record or edit a verified deposit with inline amount & TrxID validation.
 * CONNECTED TO: DepositsAndPaymentsPage.jsx and depositApi.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Payment method dropdown options or validation hints.
 * ============================================================================ */

// pages/Deposits/DepositModal.jsx - add or edit a deposit (manager) with inline validation

import { useState } from "react";
import { addDeposit, updateDeposit } from "../../api-connections/depositApi";
import FormField from "../../shared-components/FormInputField";
import MemberSelect from "../../shared-components/MemberDropdown";
import Modal, { ModalActions } from "../../shared-components/PopupModalBox";
import useAuth from "../../context-and-hooks/useAuth";
import useForm from "../../context-and-hooks/useForm";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";
import { today } from "../../helpers/moneyAndDateFormat";
import { amountProblem, trxIdProblem } from "../../helpers/formValidationRules";

const METHODS = ["Cash", "bKash", "Nagad", "Rocket", "Bank", "Card"];

const DepositModal = ({ item, people, onClose, onSaved }) => {
  const { user } = useAuth();
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  const { form, handleChange } = useForm({
    userId: item.userId || user.id,
    amount: item.amount || "",
    date: item.date || today(),
    method: item.method || "Cash",
    reference: item.reference || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const next = {};
    const amtErr = amountProblem(form.amount, { min: 1, max: 500000 });
    if (amtErr) next.amount = amtErr;
    if (!form.date) next.date = "Select payment date.";
    if (form.method !== "Cash") {
      const refErr = trxIdProblem(form.reference);
      if (refErr) next.reference = refErr;
    } else if (form.reference.trim()) {
      const refErr = trxIdProblem(form.reference);
      if (refErr) next.reference = refErr;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const result = isEdit ? await updateDeposit(messId, item.id, form) : await addDeposit(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit deposit" : "Add deposit"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        <MemberSelect label="Member" name="userId" people={people} currentId={item.userId} value={form.userId} onChange={handleChange} />
        <FormField label="Amount (৳)" type="number" name="amount" min="1" step="0.01" required value={form.amount} onChange={handleChange} error={errors.amount} />
        <FormField label="Payment date" type="date" name="date" required value={form.date} onChange={handleChange} error={errors.date} />
        <FormField label="Payment method" as="select" name="method" value={form.method} onChange={handleChange}>
          {METHODS.map((method) => <option key={method}>{method}</option>)}
        </FormField>
        <FormField
          label="Transaction reference / TrxID"
          optional={form.method === "Cash"}
          name="reference"
          placeholder={form.method === "Cash" ? "Optional cash slip ref" : "e.g. TXN48291"}
          value={form.reference}
          onChange={handleChange}
          error={errors.reference}
        />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default DepositModal;
