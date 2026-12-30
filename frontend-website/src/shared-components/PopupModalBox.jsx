/* ============================================================================
 * FILE: frontend-website/src/shared-components/PopupModalBox.jsx
 * WHAT THIS FILE DOES: Reusable popup dialog window (closes on Escape key or clicking outside) + Cancel/Save button row.
 * CONNECTED TO: Every popup form across the website
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Popup width ('max-w-md') or Save/Cancel button labels.
 * ============================================================================ */

// components/Modal.jsx
// Pop-up box over a dimmed page. Closes with Cancel, Escape or a click outside the box.

import { useEffect } from "react";

const Modal = ({ title, onClose, children }) => {
  useEffect(() => {
    const closeOnEscape = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div
      className="modal modal-open !m-0"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="modal-box max-w-md">
        <h2 className="mb-4 text-lg">{title}</h2>
        {children}
      </div>
    </div>
  );
};

// Cancel and submit buttons at the bottom of a pop-up form
export const ModalActions = ({ onClose, saving, submitText = "Save" }) => (
  <div className="mt-4 flex justify-end gap-2">
    <button type="button" className="btn btn-line" onClick={onClose}>Cancel</button>
    <button type="submit" className="btn btn-primary" disabled={saving}>
      {saving ? "Saving..." : submitText}
    </button>
  </div>
);

export default Modal;
