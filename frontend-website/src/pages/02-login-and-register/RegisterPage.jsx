/* ============================================================================
 * FILE: frontend-website/src/pages/02-login-and-register/RegisterPage.jsx
 * WHAT THIS FILE DOES: Sign Up screen (/register): creates a new user account with live password strength rules and email validation.
 * CONNECTED TO: api-connections/authApi.js and helpers/formValidationRules.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Registration form labels or optional fields.
 * ============================================================================ */

// pages/Auth/Register.jsx - Sign up

import { useState } from "react";
import { FiArrowRight } from "react-icons/fi";
import { Link, useLocation } from "react-router-dom";
import FormField from "../../shared-components/FormInputField";
import useAuth from "../../context-and-hooks/useAuth";
import useForm from "../../context-and-hooks/useForm";
import PasswordRules from "../../shared-components/PasswordStrengthHints";
import { isEmail, passwordProblem } from "../../helpers/formValidationRules";
import AuthCard from "./AuthCardBox";

// Returns the first problem in the form, or ""
function findProblem({ name, email, password, confirm }) {
  if (!name.trim() || !email.trim() || !password || !confirm) return "Fill in all fields.";
  if (!isEmail(email)) return "Enter a valid email address.";
  if (passwordProblem(password)) return passwordProblem(password);
  if (password !== confirm) return "The passwords do not match.";
  return "";
}

const Register = () => {
  const { signUp } = useAuth();
  const { state } = useLocation(); // remembers an invitation link
  const { form, handleChange } = useForm({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = findProblem(form);
    if (problem) return setError(problem);
    setSaving(true);
    try {
      await signUp(form.name, form.email, form.password); // PublicOnly then opens My Messes
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <AuthCard title="Create your account" error={error}>
      <form onSubmit={handleSubmit} noValidate>
        <FormField label="Full name" name="name" autoComplete="name" value={form.name} onChange={handleChange} />
        <FormField label="Email address" name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} />
        <FormField label="Password" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} />
        <PasswordRules password={form.password} />
        <FormField label="Confirm password" name="confirm" type="password" autoComplete="new-password" value={form.confirm} onChange={handleChange} />
        <button className="btn btn-primary mt-3 h-11 w-full" disabled={saving}>
          {saving ? "Creating..." : "Create account"} <FiArrowRight size={16} />
        </button>
      </form>
      <p className="mt-6 text-center text-muted">
        Already have an account? <Link to="/login" state={state} className="font-semibold text-primary hover:underline">Sign in</Link>
      </p>
    </AuthCard>
  );
};

export default Register;
