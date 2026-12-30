/* ============================================================================
 * FILE: frontend-website/src/routes/GuestsOnly.jsx
 * WHAT THIS FILE DOES: Redirects already logged-in users away from Login/Register straight to /messes.
 * CONNECTED TO: routes/AppRoutes.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Landing route after login (currently '/messes').
 * ============================================================================ */

// Routes/PublicOnly.jsx - Sign in and Sign up: a logged-in user goes to My Messes instead
import { Navigate, useLocation } from "react-router-dom";
import Loading from "../shared-components/LoadingSpinner";
import useAuth from "../context-and-hooks/useAuth";

const PublicOnly = ({ children }) => {
  const { user, loading } = useAuth();
  const from = useLocation().state?.from || "";
  if (loading) return <Loading />;
  // Somebody who opened an invitation link (/join/CODE) continues there after signing in
  if (user) return <Navigate to={from.startsWith("/join/") ? from : "/messes"} replace />;
  return children;
};

export default PublicOnly;
