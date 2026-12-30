/* ============================================================================
 * FILE: frontend-website/src/shared-components/MessMateLogo.jsx
 * WHAT THIS FILE DOES: MessMate brand icon + text logo used in headers and login cards.
 * CONNECTED TO: TopNavBar.jsx, AuthCardBox.jsx, PageFooter.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Brand name text ('MessMate') or logo size.
 * ============================================================================ */

// components/Logo.jsx - MessMate logo with the name
import { Link } from "react-router-dom";

const Logo = ({ to = "/" }) => (
  <Link to={to} className="flex w-fit items-center gap-2.5 text-xl font-semibold tracking-tight">
    <img src="/logo.svg" alt="" className="h-9 w-9" /> MessMate
  </Link>
);

export default Logo;
