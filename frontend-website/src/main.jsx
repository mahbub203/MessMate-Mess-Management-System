/* ============================================================================
 * FILE: frontend-website/src/main.jsx
 * WHAT THIS FILE DOES: Frontend entry point: starts React, loads global CSS styles, wraps the app in login state (AuthContext), and mounts all routes.
 * CONNECTED TO: routes/AppRoutes.jsx, context-and-hooks/AuthContext.jsx, and index.css
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Usually does not need edits unless adding another global provider.
 * ============================================================================ */

// main.jsx
// Starts the React app.

import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "./index.css";
import { router } from "./routes/AppRoutes";
import AuthProvider from "./context-and-hooks/AuthContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>
);
