/* ============================================================================
 * FILE: frontend-website/src/routes/RequireLogin.jsx
 * WHAT THIS FILE DOES: Protects private pages: if a visitor is not logged in, automatically sends them to /login.
 * CONNECTED TO: routes/AppRoutes.jsx and context-and-hooks/useAuth.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Redirect path when not logged in.
 * ============================================================================ */

// Routes/PrivateRoutes.jsx - only logged-in users can open the pages inside
import { Navigate, useLocation } from "react-router-dom";
import Loading from "../shared-components/LoadingSpinner";
import useAuth from "../context-and-hooks/useAuth";

const PrivateRoutes = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
};

export default PrivateRoutes;
