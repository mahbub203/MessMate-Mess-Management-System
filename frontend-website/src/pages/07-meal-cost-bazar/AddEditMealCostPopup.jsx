/* ============================================================================
 * FILE: frontend-website/src/pages/07-meal-cost-bazar/AddEditMealCostPopup.jsx
 * WHAT THIS FILE DOES: Add/Edit Meal Cost popup with the built-in 'AI Smart Bazar Receipt Parser' (paste messy grocery text like '2kg chicken 440, 5kg rice 380' and click AI Auto-Fill) plus inline validation.
 * CONNECTED TO: MealCostPage.jsx, aiAssistantApi.js, and formValidationRules.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - AI parser example placeholder text or form validation messages.
 * ============================================================================ */

// pages/Bazar/BazarModal.jsx - add or edit a meal cost (manager) with AI Smart Bazar Parser & validation

import { useState } from "react";
import { FiCpu } from "react-icons/fi";
import { parseBazarWithAi } from "../../api-connections/aiAssistantApi";
import { addBazar, updateBazar } from "../../api-connections/mealCostBazarApi";
import FormField from "../../shared-components/FormInputField";
import MemberSelect from "../../shared-components/MemberDropdown";
import Modal, { ModalActions } from "../../shared-components/PopupModalBox";
import useAuth from "../../context-and-hooks/useAuth";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";
import { today } from "../../helpers/moneyAndDateFormat";
import { amountProblem } from "../../helpers/formValidationRules";

const BazarModal = ({ item, people, onClose, onSaved }) => {
  const { user } = useAuth();
  const { messId } = useMess();
  const isEdit = Boolean(item.id);
  const [form, setForm] = useState({
    purchaser: item.purchaserId || user.id,
    date: item.date || today(),
    amount: item.amount || "",
    description: item.description || "",
    note: item.note || "",
  });
  const [rawNote, setRawNote] = useState("");
  const [parsing, setParsing] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const isKnown = !isEdit || people.some((person) => person.userId === item.purchaserId);
  const options = isKnown ? people : [...people, { userId: item.purchaserId, name: item.purchaserName }];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleAiParse = async () => {
    if (!rawNote.trim()) {
      showError("Type items with prices first, e.g. '2kg chicken 440, 5kg rice 380, spices 180'");
      return;
    }
    setParsing(true);
    try {
      const parsed = await parseBazarWithAi(messId, rawNote);
      setForm((prev) => ({
        ...prev,
        amount: parsed.amount || prev.amount,
        description: parsed.description || prev.description,
        note: parsed.note || prev.note,
      }));
      setErrors({});
      showSuccess("AI auto-filled total amount and item breakdown.");
    } catch (err) {
      showError(err.message);
    } finally {
      setParsing(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const next = {};
    const amtErr = amountProblem(form.amount, { min: 1, max: 500000 });
    if (amtErr) next.amount = amtErr;
    if (!form.date) next.date = "Select bazar date.";
    if (!form.description.trim()) next.description = "Enter purchased items / description.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      const result = isEdit ? await updateBazar(messId, item.id, form) : await addBazar(messId, form);
      showSuccess(result.message);
      onSaved();
      onClose();
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  return (
    <Modal title={isEdit ? "Edit Meal Cost" : "Add Meal Cost"} onClose={onClose}>
      {!isEdit && (
        <div className="mb-3 rounded-lg border border-primary/25 bg-mint/40 p-2.5">
          <div className="mb-1 flex items-center justify-between text-xs font-semibold text-dark">
            <span className="inline-flex items-center gap-1"><FiCpu size={13} /> AI Smart Bazar Receipt Parser</span>
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              className="control text-xs"
              placeholder="e.g. 2kg chicken 440, 5kg rice 380, onion 120"
              value={rawNote}
              onChange={(e) => setRawNote(e.target.value)}
            />
            <button type="button" className="btn btn-mint btn-sm shrink-0" disabled={parsing} onClick={handleAiParse}>
              {parsing ? "Parsing..." : "AI Auto-Fill"}
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <MemberSelect label="Purchaser" name="purchaser" people={options} currentId={item.purchaserId} value={form.purchaser} onChange={handleChange} />
        <FormField label="Date" type="date" name="date" required value={form.date} onChange={handleChange} error={errors.date} />
        <FormField label="Amount (৳)" type="number" name="amount" min="1" step="0.01" required value={form.amount} onChange={handleChange} error={errors.amount} />
        <FormField label="Description" name="description" placeholder="e.g. Chicken, rice, vegetables" value={form.description} onChange={handleChange} error={errors.description} />
        <FormField label="Note" optional name="note" value={form.note} onChange={handleChange} />
        <ModalActions onClose={onClose} saving={saving} />
      </form>
    </Modal>
  );
};

export default BazarModal;
