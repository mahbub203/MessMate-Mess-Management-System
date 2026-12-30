/* ============================================================================
 * FILE: frontend-website/src/context-and-hooks/useAuth.jsx
 * WHAT THIS FILE DOES: Shortcut hook used by pages to read the logged-in user and logOut function.
 * CONNECTED TO: AuthContext.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Usually does not need edits.
 * ============================================================================ */

// hooks/useAuth.jsx - the logged-in user: { user, loading, signIn, signUp, logOut, setUser }
import { useContext } from "react";
import { AuthContext } from "./AuthContext";

const useAuth = () => useContext(AuthContext);

export default useAuth;
