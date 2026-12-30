/* ============================================================================
 * FILE: frontend-website/src/layout/PublicLayout.jsx
 * WHAT THIS FILE DOES: Page frame for public pages (Home & Forgot Password): puts TopNavBar on top and PageFooter at the bottom.
 * CONNECTED TO: pages/01-home-landing/TopNavBar.jsx & PageFooter.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Public page wrapper layout.
 * ============================================================================ */

// Layout/Main.jsx - public pages: navbar on top, footer below
import { Outlet } from "react-router-dom";
import Footer from "../pages/01-home-landing/PageFooter";
import NavBar from "../pages/01-home-landing/TopNavBar";

const Main = () => (
  <div className="flex min-h-screen flex-col">
    <NavBar />
    <main className="flex-1"><Outlet /></main>
    <Footer />
  </div>
);

export default Main;
