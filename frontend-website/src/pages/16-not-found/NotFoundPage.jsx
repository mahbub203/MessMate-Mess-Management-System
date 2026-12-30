/* ============================================================================
 * FILE: frontend-website/src/pages/16-not-found/NotFoundPage.jsx
 * WHAT THIS FILE DOES: 404 Page Not Found screen shown whenever someone visits an unknown URL.
 * CONNECTED TO: routes/AppRoutes.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - 404 message text and Home button label.
 * ============================================================================ */

// pages/NotFound/NotFound.jsx - shown for an address that does not exist
import { Link } from "react-router-dom";

const NotFound = () => (
  <main className="grid min-h-screen place-content-center gap-4 p-4 text-center">
    <h1>Page not found</h1>
    <Link to="/" className="btn btn-primary">Back to home</Link>
  </main>
);

export default NotFound;
