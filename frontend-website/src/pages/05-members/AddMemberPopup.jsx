/* ============================================================================
 * FILE: frontend-website/src/pages/05-members/AddMemberPopup.jsx
 * WHAT THIS FILE DOES: Popup form for the Manager to directly add a registered user into the mess by email.
 * CONNECTED TO: MembersPage.jsx and memberApi.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Form labels or helper hints.
 * ============================================================================ */

// pages/Members/AddMemberModal.jsx
// Add member pop-up (manager). A new account gets a temporary password, shown only once.

import { useState } from "react";
import { addMember } from "../../api-connections/memberApi";
import BloodGroupSelect from "../../shared-components/BloodGroupDropdown";
import FormField from "../../shared-components/FormInputField";
import Modal, { ModalActions } from "../../shared-components/PopupModalBox";
import useForm from "../../context-and-hooks/useForm";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";

const AddMemberModal = ({ onClose, onAdded }) => {
  const { messId } = useMess();
  const { form, handleChange } = useForm({ name: "", email: "", phone: "", bloodGroup: "" });
  const [saving, setSaving] = useState(false);
  const [newAccount, setNewAccount] = useState(null); // { email, temporaryPassword }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const result = await addMember(messId, form);
      onAdded();
      showSuccess(`${result.name} was added.`);
      if (!result.temporaryPassword) return onClose(); // this email already had an account
      setNewAccount(result);
    } catch (err) {
      showError(err.message);
      setSaving(false);
    }
  };

  // ---------- After saving: show the temporary password once ----------
  if (newAccount) {
    return (
      <Modal title="Account created" onClose={onClose}>
        <p className="mb-3">Give these sign-in details to {newAccount.name}. The password is shown only now.</p>
        <p>Email: <b className="font-semibold">{newAccount.email}</b></p>
        <p>Temporary password: <b className="select-all font-mono text-lg tracking-wider text-dark">{newAccount.temporaryPassword}</b></p>
        <p className="hint mt-3">They can change it on the Profile page.</p>
        <div className="mt-4 flex justify-end"><button className="btn btn-primary" onClick={onClose}>Done</button></div>
      </Modal>
    );
  }

  // ---------- The form ----------
  return (
    <Modal title="Add member" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <FormField label="Name" name="name" autoFocus value={form.name} onChange={handleChange} />
        <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} />
        <FormField label="Phone number" name="phone" type="tel" value={form.phone} onChange={handleChange} />
        <BloodGroupSelect value={form.bloodGroup} onChange={handleChange} />
        <p className="hint">If this email has no account yet, a new one is created with a temporary password.</p>
        <ModalActions onClose={onClose} saving={saving} submitText="Add member" />
      </form>
    </Modal>
  );
};

export default AddMemberModal;
