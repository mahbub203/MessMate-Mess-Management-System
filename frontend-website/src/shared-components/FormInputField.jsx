/* ============================================================================
 * FILE: frontend-website/src/shared-components/FormInputField.jsx
 * WHAT THIS FILE DOES: Reusable form field (label + input/select/textarea + red inline validation error text + helper hint).
 * CONNECTED TO: Almost every form and popup across the website
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Error message color or input styling.
 * ============================================================================ */

// components/FormField.jsx
// A label with an input, optional inline validation error, and helper hint.

const FormField = ({ label, optional, error, hint, as: Control = "input", className = "", ...props }) => (
  <label className={`field ${className}`}>
    <span className="field-label">
      {label} {optional && <span className="font-normal text-muted">(optional)</span>}
    </span>
    <Control
      className={`control ${error ? "!border-error focus-visible:!outline-error" : ""}`}
      aria-invalid={Boolean(error)}
      {...props}
    />
    {error && <span className="mt-1 block text-xs font-medium text-error">{error}</span>}
    {!error && hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
  </label>
);

export default FormField;
