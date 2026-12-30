/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/BalanceAdjustmentPopup.jsx
 * WHAT THIS FILE DOES: Manager popup to add or subtract a balance adjustment (with reason) for any member.
 * CONNECTED TO: DepositsAndPaymentsPage.jsx and depositApi.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Adjustment form labels.
 * ============================================================================ */

// pages/Deposits/AdjustmentModal.jsx - add or edit a balance adjustment (manager)

import { useState } from "react";
import { addAdjustment, updateAdjustment } from "../../api-connections/depositApi";
import FormField from "../../shared-components/FormInputField";
import MemberSelect from "../../shared-components/MemberDropdown";
import Modal, { ModalActions } from "../../shared-components/PopupModalBox";
import useAuth from "../../context-and-hooks/useAuth";
import useForm from "../../context-and-hooks/useForm";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";
import { today } from "../../helpers/moneyAndDateFormat";

const AdjustmentModal = ({ item, people, onClose, onSaved }) => {
  const { user } = useAuth();
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  // The saved amount has a sign. The form shows a type and a positive amount.
  const { form, handleChange } = useForm({
    userId: item.userId || user.id,
    type: item.amount < 0 ? "subtract" : "add",
    amount: item.amount ? Math.abs(item.amount) : "",
    date: item.date || today(),
    reason: item.reason || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = isEdit ? await updateAdjustment(messId, item.id, form) : await addAdjustment(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit adjustment" : "Adjust balance"} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <MemberSelect label="Member" name="userId" people={people} currentId={item.userId} value={form.userId} onChange={handleChange} />
        <FormField label="Type" as="select" name="type" value={form.type} onChange={handleChange}>
          <option value="add">Add to balance (credit)</option>
          <option value="subtract">Subtract from balance (due)</option>
        </FormField>
        <FormField label="Amount (৳)" type="number" name="amount" min="0.01" step="0.01" required value={form.amount} onChange={handleChange} />
        <FormField label="Date" type="date" name="date" required value={form.date} onChange={handleChange} />
        <FormField label="Reason" name="reason" required value={form.reason} onChange={handleChange} />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default AdjustmentModal;
