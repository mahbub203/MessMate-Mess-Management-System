/* ============================================================================
 * FILE: frontend-website/src/routes/AppRoutes.jsx
 * WHAT THIS FILE DOES: Maps every browser URL (/dashboard, /members, /meals, /meal-cost, /deposits, /ai-assistant, /db-explorer, etc.) to its page component.
 * CONNECTED TO: All 16 page folders inside frontend-website/src/pages/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Add a new page URL or change an existing URL path.
 * ============================================================================ */

// Routes/Routes.jsx
// Every page and its address.

import { createBrowserRouter, Navigate } from "react-router-dom";
import Main from "../layout/PublicLayout";
import MessLayout from "../layout/MessAppLayout";
import PrivateRoutes from "./RequireLogin";
import PublicOnly from "./GuestsOnly";
import Landing from "../pages/01-home-landing/HomePage";
import Login from "../pages/02-login-and-register/LoginPage";
import Register from "../pages/02-login-and-register/RegisterPage";
import ForgotPassword from "../pages/02-login-and-register/ForgotPasswordPage";
import MyMesses from "../pages/03-my-messes/MyMessesPage";
import Dashboard from "../pages/04-dashboard/DashboardPage";
import Members from "../pages/05-members/MembersPage";
import Meals from "../pages/06-meal-management/MealManagementPage";
import Bazar from "../pages/07-meal-cost-bazar/MealCostPage";
import Schedule from "../pages/08-bazar-schedule/BazarSchedulePage";
import Deposits from "../pages/09-deposits-and-payments/DepositsAndPaymentsPage";
import Polls from "../pages/10-weekend-polls/WeekendPollsPage";
import AiAssistant from "../pages/11-ai-assistant/AiAssistantPage";
import DbExplorer from "../pages/12-database-explorer/DatabaseExplorerPage";
import Notifications from "../pages/13-notifications/NotificationsPage";
import Settings from "../pages/14-mess-settings/MessSettingsPage";
import Profile from "../pages/15-user-profile/UserProfilePage";
import NotFound from "../pages/16-not-found/NotFoundPage";

export const router = createBrowserRouter([
  // ---------- Public pages ----------
  {
    path: "/",
    element: <Main />,
    children: [
      { index: true, element: <Landing /> },
      { path: "forgot-password", element: <ForgotPassword /> },
    ],
  },
  { path: "/login", element: <PublicOnly><Login /></PublicOnly> },
  { path: "/register", element: <PublicOnly><Register /></PublicOnly> },

  // ---------- After login ----------
  { path: "/messes", element: <PrivateRoutes><MyMesses /></PrivateRoutes> },
  { path: "/join/:code", element: <PrivateRoutes><MyMesses /></PrivateRoutes> },

  // ---------- Inside a mess ----------
  {
    path: "/mess/:messId",
    element: <PrivateRoutes><MessLayout /></PrivateRoutes>,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },
      { path: "members", element: <Members /> },
      { path: "meals", element: <Meals /> },
      { path: "meal-cost", element: <Bazar /> },
      { path: "schedule", element: <Schedule /> },
      { path: "deposits", element: <Deposits /> },
      { path: "polls", element: <Polls /> },
      { path: "ai-assistant", element: <AiAssistant /> },
      { path: "db-explorer", element: <DbExplorer /> },
      { path: "notifications", element: <Notifications /> },
      { path: "settings", element: <Settings /> },
      { path: "profile", element: <Profile /> },
    ],
  },
  { path: "*", element: <NotFound /> },
]);
