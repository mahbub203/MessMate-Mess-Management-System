/* ============================================================================
 * FILE: frontend-website/src/api-connections/authApi.js
 * WHAT THIS FILE DOES: Frontend API calls for Login, Register, Profile, and Password change.
 * CONNECTED TO: backend-server/api-routes/authRoutes.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Only change if you change backend /api/auth URLs.
 * ============================================================================ */

// api/authApi.js - account
import client from "./axiosClient";

export const register = (data) => client.post("/auth/register", data);
export const login = (data) => client.post("/auth/login", data);
export const forgotPassword = (email) => client.post("/auth/forgot-password", { email });
export const getMe = () => client.get("/auth/me");
export const updateProfile = (data) => client.patch("/auth/profile", data);
export const changePassword = (data) => client.patch("/auth/password", data);
