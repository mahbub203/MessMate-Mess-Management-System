/* ============================================================================
 * FILE: frontend-website/tailwind.config.js
 * WHAT THIS FILE DOES: Controls the ENTIRE website's color theme (Forest Green #23593d, Mint #def1e2, Red error #bc4945) and fonts (DM Sans + Hind Siliguri).
 * CONNECTED TO: Every page and component in frontend-website/src/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Primary brand color ('primary: #23593d') and secondary mint color ('mint: #def1e2')
 *   - Error red color ('error: #bc4945') or page background ('page: #f7f7f4')
 * ============================================================================ */

import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', '"Hind Siliguri"', "system-ui", '"Segoe UI"', "Arial", "sans-serif"],
      },
      // MessMate colours. The button green is "primary" in the daisyUI theme below.
      colors: {
        logo: "#2f6b4f",
        dark: "#123c27",
        mint: "#def1e2",
        unread: "#e2f1e6",
        page: "#f7f7f4",
        sand: "#f2f1ed",
        line: "#e4e3df",
        muted: "#5e6561",
      },
      maxWidth: { content: "1240px" },
    },
  },
  plugins: [daisyui],
  daisyui: {
    logs: false,
    themes: [
      {
        messmate: {
          primary: "#23593d",
          "primary-content": "#ffffff",
          secondary: "#def1e2",
          "secondary-content": "#123c27",
          accent: "#2f6b4f",
          neutral: "#1f2622",
          "base-100": "#ffffff",
          "base-200": "#f7f7f4",
          "base-300": "#e4e3df",
          "base-content": "#1f2622",
          success: "#23593d",
          error: "#bc4945",
          "error-content": "#ffffff",
          "--rounded-box": "0.625rem",
          "--rounded-btn": "0.375rem",
          "--animation-btn": "0",
          "--btn-focus-scale": "1",
        },
      },
    ],
  },
};
