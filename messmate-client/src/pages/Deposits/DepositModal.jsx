// pages/Deposits/DepositModal.jsx - add or edit a deposit (manager) with inline validation

import { useState } from "react";
import { addDeposit, updateDeposit } from "../../api/depositApi";
import FormField from "../../components/FormField";
import MemberSelect from "../../components/MemberSelect";
import Modal, { ModalActions } from "../../components/Modal";
import useAuth from "../../hooks/useAuth";
import useForm from "../../hooks/useForm";
import useMess from "../../hooks/useMess";
import { showError, showSuccess } from "../../utils/alerts";
import { today } from "../../utils/format";
import { amountProblem, trxIdProblem } from "../../utils/validate";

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
