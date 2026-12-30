# MessMate — Project Architecture & Viva Presentation Guide

Use this guide alongside **`00_START_HERE_HOW_TO_EDIT.md`** to present every requirement to Sir cleanly.

---

## 1. Plain-English Folder Structure

```text
MessMate-Mess-Management-System/
├── 00_START_HERE_HOW_TO_EDIT.md        # Beginner map: "Want to change X -> Open File Y"
├── VIVA_GUIDE.md                       # This defense & demo guide
├── package.json                        # Root scripts: setup, dev, seed, build, start, db:inspect
├── scripts/                            # setup.js (installer) & db-inspect.js (terminal DB viewer)
├── frontend-website/                   # EVERYTHING VISIBLE ON SCREEN (React + Vite + Tailwind)
│   ├── index.html                      # Browser tab title & icon
│   ├── tailwind.config.js              # Brand colors & fonts
│   └── src/
│       ├── pages/                      # 16 numbered folders — ONE folder per website page!
│       │   ├── 01-home-landing/
│       │   ├── 02-login-and-register/
│       │   ├── 03-my-messes/
│       │   ├── 04-dashboard/
│       │   ├── 05-members/
│       │   ├── 06-meal-management/
│       │   ├── 07-meal-cost-bazar/
│       │   ├── 08-bazar-schedule/
│       │   ├── 09-deposits-and-payments/
│       │   ├── 10-weekend-polls/
│       │   ├── 11-ai-assistant/
│       │   ├── 12-database-explorer/
│       │   ├── 13-notifications/
│       │   ├── 14-mess-settings/
│       │   ├── 15-user-profile/
│       │   └── 16-not-found/
│       ├── layout/                     # SidebarMenu.jsx, TopHeaderBar.jsx, MessAppLayout.jsx
│       ├── routes/                     # AppRoutes.jsx, RequireLogin.jsx, GuestsOnly.jsx
│       ├── shared-components/          # Reusable UI (FormInputField, PopupModalBox, StatusBadge...)
│       ├── api-connections/            # Axios files that call backend-server/
│       ├── context-and-hooks/          # Logged-in user & active mess state
│       └── helpers/                    # pdfReportGenerator.js, formValidationRules.js, moneyAndDateFormat.js
└── backend-server/                     # SERVER BRAIN & MONGODB DATABASE (Node + Express + Mongoose)
    ├── server.js                       # Express startup & route mount
    ├── database-connection/            # connectMongoDB.js
    ├── database-models/                # 12 MongoDB Schemas (*Model.js)
    ├── api-routes/                     # REST endpoints (/api/...)
    ├── feature-controllers/            # CRUD, Payments, AI Assistant, DB Explorer logic
    ├── security-middleware/            # JWT auth & Manager-only guards
    ├── business-services/              # monthlyMealCalculation.js (Meal Rate formula)
    ├── validation-and-helpers/         # inputValidationRules.js (BD phone, card, TrxID, amount, password)
    └── demo-data-seeder/               # seedDemoDatabase.js (`npm run seed`)
```

---

## 2. How to Show MongoDB Live to Sir

1. **In-App Live Database Explorer:** Sign in as Manager (`rahim@example.com` / `123456`) → click **`Database`** in the left sidebar (`/db-explorer`). Shows all 12 MongoDB collections, counts, schemas, Table view, and raw JSON documents live.
2. **Terminal CLI:** Run `npm run db:inspect` to display all 12 MongoDB collections and exact document counts.
3. **External GUI (MongoDB Compass / Atlas):** Connect to `mongodb://localhost:27017/messmate_v6`, or paste a cloud Atlas URI into `backend-server/.env` (`MONGO_URI=...`) and run `npm run seed`.

---

## 3. 5-Minute Live Demo Flow for Sir

1. **Dashboard + Monthly PDF:** Sign in (`rahim@example.com` / `123456`) → click **Monthly PDF** or **Print Report**.
2. **Payment Gateway + Validation + Receipt PDF:** Open **Deposits & Pay** → click **Pay Online** → first test invalid phone (`12345`) to prove validation → pay with `01712345678` + OTP `123456` → download **Receipt PDF** → also approve/edit/delete a manual `TrxID` payment.
3. **AI Smart Bazar Parser + Bazar PDF:** Open **Meal Cost** → click **+ Add Cost** → type `"2kg chicken 440, 5kg rice 380, onion 120"` → click **AI Auto-Fill** → save → export **Bazar PDF**.
4. **AI Mess Assistant:** Open **AI Assistant** → show month-end forecast & category bars → ask `"Kar koto due ache?"`.
5. **Live Database Proof:** Open **Database** (`/db-explorer`) → click `payments`, `deposits`, `bazars` in Table & JSON views to prove every action saved directly to MongoDB!
