/* ============================================================================
 * FILE: backend-server/api-routes/authRoutes.js
 * WHAT THIS FILE DOES: Maps login, register, forgot-password, profile update, and password change URLs (/api/auth/...).
 * CONNECTED TO: feature-controllers/authController.js and 02-login-and-register/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add new account-related endpoints here.
 * ============================================================================ */

// routes/authRoutes.js  ->  /api/auth

const router = require("express").Router();
const auth = require("../feature-controllers/authController");
const { requireAuth } = require("../security-middleware/authGuardMiddleware");

// ---------- Public ----------
router.post("/register", auth.register);
router.post("/login", auth.login);
router.post("/forgot-password", auth.forgotPassword);

// ---------- Logged in ----------
router.get("/me", requireAuth, auth.getMe);
router.patch("/profile", requireAuth, auth.updateProfile);
router.patch("/password", requireAuth, auth.changePassword);

module.exports = router;
