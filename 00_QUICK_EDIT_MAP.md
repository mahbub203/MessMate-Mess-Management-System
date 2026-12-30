# Quick Edit Cheat Sheet — "Sir Says Change X -> Open Exact File Y"

Keep this file open during your practicum demo. If Sir asks you to **change or explain** anything live, jump directly to the file listed below:

| If Sir Says... | Open This Exact File |
|---|---|
| **"Change the MongoDB connection / URI"** | `messmate-server/.env` (`MONGO_URI`) & `messmate-server/config/db.js` |
| **"Show me your Database tables/schemas"** | In browser: Sidebar → **`Database`** (`/db-explorer`)<br>In code: `messmate-server/models/` (12 schema files) |
| **"Change the Payment Gateway / OTP / Methods"** | Backend: `messmate-server/controllers/paymentController.js` (`DEMO_OTP`, `GATEWAY_METHODS`)<br>Frontend: `messmate-client/src/pages/Deposits/payments/PaymentCheckoutModal.jsx` |
| **"Change Manual TrxID Approval / CRUD"** | Backend: `messmate-server/controllers/paymentController.js`<br>Frontend: `messmate-client/src/pages/Deposits/payments/PaymentTable.jsx` & `ManualPaymentModal.jsx` |
| **"Change Validation rules (Phone, Amount, Card, TrxID, Password)"** | Backend: `messmate-server/utils/validate.js`<br>Frontend: `messmate-client/src/utils/validate.js` |
| **"Change PDF header / columns / signature / print design"** | `messmate-client/src/utils/pdfReports.js` |
| **"Change AI Assistant answers / forecast / Gemini model"** | Backend: `messmate-server/controllers/aiController.js`<br>Frontend: `messmate-client/src/pages/AiAssistant/AiAssistant.jsx` |
| **"Change AI Smart Bazar Parser"** | Backend: `messmate-server/controllers/aiController.js` (`parseBazarText`)<br>Frontend: `messmate-client/src/pages/Bazar/BazarModal.jsx` |
| **"Change Meal Rate formula (Total Bazar / Total Meals)"** | `messmate-server/services/monthCalc.js` |
| **"Change Dashboard layout or buttons"** | `messmate-client/src/pages/Dashboard/Dashboard.jsx` |
| **"Change Sidebar menu items or colors/theme"** | Menu: `messmate-client/src/Layout/Sidebar.jsx`<br>Colors: `messmate-client/tailwind.config.js` & `messmate-client/src/index.css` |
| **"Change Demo Users / Seed Data"** | `messmate-server/seed/seed.js` (then run `npm run seed`) |
