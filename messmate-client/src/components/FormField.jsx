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
