/* ============================================================================
 * FILE: frontend-website/src/pages/02-login-and-register/AuthCardBox.jsx
 * WHAT THIS FILE DOES: Centered white card container shared by Login, Register, and Forgot Password screens.
 * CONNECTED TO: LoginPage.jsx, RegisterPage.jsx, ForgotPasswordPage.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Card width or logo header styling.
 * ============================================================================ */

// pages/Auth/AuthCard.jsx - the centred white card around the Sign in and Sign up forms
import { FiArrowLeft } from "react-icons/fi";
import { Link } from "react-router-dom";
import Logo from "../../shared-components/MessMateLogo";

const AuthCard = ({ title, error, children }) => (
  <main className="flex min-h-screen items-stretch justify-center sm:items-center sm:p-5">
    <div className="w-full max-w-[560px] border-line bg-white px-5 py-10 sm:rounded-3xl sm:border sm:px-12 sm:py-14">
      <Logo />
      <Link to="/" className="mb-8 mt-6 flex w-fit items-center gap-2 font-medium text-muted hover:text-base-content">
        <FiArrowLeft size={16} /> Back to home
      </Link>
      <h1 className="mb-6 text-[28px] md:text-3xl">{title}</h1>
      {error && <p role="alert" className="mb-4 rounded border border-error bg-error/10 px-3 py-2 text-error">{error}</p>}
      {children}
    </div>
  </main>
);

export default AuthCard;
