# MessMate — Project Architecture & Viva Presentation Guide

Use this quick reference to show **where every feature and code file lives** during your practicum defense.

---

## 1. High-Level Folder Structure (Clean MVC + React)

```text
MessMate-Mess-Management-System/
├── package.json                # Root scripts: setup, dev, seed, build, start, db:inspect
├── scripts/
│   ├── setup.js                # 1-command project installer & .env generator
│   └── db-inspect.js           # Terminal MongoDB collection & document counter
├── messmate-server/            # Backend (Node.js + Express 5 + MongoDB/Mongoose)
│   ├── index.js                # App entry point, CORS, API routes, production SPA serving
│   ├── config/db.js            # MongoDB connection & unique index initialization
│   ├── models/                 # 12 Mongoose Schemas (Database tables/collections)
│   ├── routes/                 # REST API endpoints (/api/auth, /api/messes/...)
│   ├── controllers/            # Business logic (CRUD, Payments, AI, DB Explorer)
│   ├── middleware/             # JWT Auth, Manager RBAC guard, central Error Handler
│   ├── services/               # Month meal-rate math (monthCalc.js), notifications, polls
│   ├── utils/validate.js       # Server-side input validation (BD phone, TrxID, Card, Amount)
│   └── seed/seed.js            # Demo database seeder
└── messmate-client/            # Frontend (React 18 + Vite + Tailwind + daisyUI)
    └── src/
        ├── Routes/Routes.jsx   # All frontend routes
        ├── Layout/Sidebar.jsx  # Sidebar navigation menu
        ├── api/                # Axios API clients (one file per module)
        ├── pages/              # Feature pages (Dashboard, Deposits, Bazar, AI, DB Explorer...)
        ├── components/         # Reusable UI (Modal, FormField, Badge, StatCard...)
        └── utils/
            ├── validate.js     # Client-side real-time form validation
            └── pdfReports.js   # Downloadable .pdf (jsPDF) & Print A4 generators
```

---

## 2. How to Show the Database Properly to Sir

> **Note:** MongoDB (`localhost:27017`) is a database server, NOT a webpage — opening `https://localhost:27017` in Chrome will not show a page. Use any of these **3 proper ways** instead:

1. **Inside MessMate (Fastest & Live):**
   - Sign in as Manager (`rahim@example.com` / `123456`) → click **`Database`** in the left sidebar (`/db-explorer`).
   - Shows live connection status (`localhost:27017/messmate_v6`, MongoDB version), all **12 collections**, document counts, Mongoose schema fields, **Table view**, and raw **JSON BSON documents** (real `_id` and `ObjectId` relations).
2. **In Terminal (CLI):**
   - Run `npm run db:inspect` to print a live table of all 12 MongoDB collections and exact document counts.
3. **In MongoDB Compass / VS Code Extension (External GUI):**
   - Paste this Connection String: `mongodb://localhost:27017/messmate_v6`
   - Or paste a **MongoDB Atlas** cloud URI into `messmate-server/.env` (`MONGO_URI=mongodb+srv://...`) and run `npm run seed`.

---

## 3. Rubric-to-Code Quick Lookup (Show Sir Any File in 2 Seconds)

| Feature Sir Asks For | Backend File(s) | Frontend File(s) |
|---|---|---|
| **Database Connection** | `messmate-server/config/db.js`, `messmate-server/.env` | `messmate-client/src/pages/DbExplorer/DbExplorer.jsx` |
| **12 Database Schemas** | `messmate-server/models/*.js` (`User`, `Mess`, `Membership`, `Meal`, `Bazar`, `Deposit`, `Payment`, `Adjustment`, `Schedule`, `Poll`, `JoinRequest`, `Notification`) | `messmate-client/src/pages/DbExplorer/DbExplorer.jsx` |
| **CRUD Operations** | `messmate-server/controllers/bazarController.js`, `depositController.js`, `paymentController.js`, `mealController.js`, `pollController.js` | `messmate-client/src/pages/Bazar/Bazar.jsx`, `Deposits/Deposits.jsx`, `Meals/Meals.jsx`, `Polls/Polls.jsx` |
| **Transaction & Payment Gateway** | `messmate-server/models/Payment.js`, `messmate-server/controllers/paymentController.js`, `messmate-server/routes/paymentRoutes.js` | `messmate-client/src/pages/Deposits/payments/PaymentCheckoutModal.jsx`, `ManualPaymentModal.jsx`, `PaymentTable.jsx` |
| **Validation (Client + Server)** | `messmate-server/utils/validate.js` (BD phone `013–019`, 16-digit card/expiry/CVV, unique `TrxID`, amount bounds, password rules) | `messmate-client/src/utils/validate.js`, `messmate-client/src/components/FormField.jsx` |
| **PDF Download & Print** | Uses live API data from `/summary`, `/bazar`, `/deposits`, `/payments`, `/members/:id/history` | `messmate-client/src/utils/pdfReports.js` (4 PDFs: Monthly Statement, Payment Receipt, Bazar Ledger, Member Bill) |
| **AI Integration** | `messmate-server/controllers/aiController.js` (`@google/genai` `gemini-3.8-flash` + built-in live-data analytics fallback), `messmate-server/routes/aiRoutes.js` | `messmate-client/src/pages/AiAssistant/AiAssistant.jsx` & AI Bazar Parser in `messmate-client/src/pages/Bazar/BazarModal.jsx` |
| **Meal Rate Calculation** | `messmate-server/services/monthCalc.js` (`Meal Rate = Total Bazar / Total Units`) | `messmate-client/src/pages/Dashboard/Dashboard.jsx` |

---

## 4. 5-Minute Live Demo Flow for Sir

1. **Login & Dashboard:** Sign in as `rahim@example.com` / `123456` → show live Mess Summary & click **Monthly PDF** / **Print Report**.
2. **Payment Transaction + Validation:** Open **Deposits & Pay** → click **Pay Online** → first enter an invalid wallet number (`12345`) to prove real-time validation → then enter `01712345678`, OTP `123456` → download the verified **Receipt PDF** → also approve/edit/delete a manual `TrxID` payment to show full CRUD.
3. **AI Smart Bazar Parser + Bazar PDF:** Open **Meal Cost** → click **+ Add Cost** → type `"2kg chicken 440, 5kg rice 380, onion 120"` → click **AI Auto-Fill** → save → export **Bazar PDF**.
4. **AI Mess Assistant:** Open **AI Assistant** → show month-end forecast & category bars → type `"Kar koto due ache?"` in chat → show live MongoDB answer.
5. **Live Database Proof:** Open **Database** (`/db-explorer`) in the sidebar → click `payments`, `deposits`, and `bazars` in Table & JSON views to prove every action just performed was persisted directly into MongoDB!
