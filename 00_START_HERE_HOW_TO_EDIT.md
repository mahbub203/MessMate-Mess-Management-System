# START HERE — Beginner's Map to Editing Anything on MessMate

You do **NOT** need to know coding to find and edit anything in this project.
The project is split into **2 simple top-level folders**:

1. **`frontend-website/`** → Everything you **SEE and CLICK** on the website (pages, text, colors, buttons, popups, PDFs).
2. **`backend-server/`** → The **BRAIN & DATABASE** behind the website (MongoDB tables, meal-rate formula, payment OTP, server validation, AI logic).

Every single folder has its own **`README.md`**, and every single code file starts with a plain-English comment telling you **what it does** and **what you can safely change**.

---

## Page-by-Page Map: "I Want to Change Something on THIS Website Page..."

| Website Page You Are Looking At | Go Here for the Screen / UI (`frontend-website/`) | Go Here for Backend Logic (`backend-server/`) |
|---|---|---|
| **Website Colors & Fonts** | `frontend-website/tailwind.config.js` & `src/index.css` | *(frontend only)* |
| **Left Sidebar Menu Names** | `frontend-website/src/layout/SidebarMenu.jsx` | *(frontend only)* |
| **Home / Landing Page** (`/`) | `frontend-website/src/pages/01-home-landing/` | *(public page)* |
| **Login / Register** (`/login`) | `frontend-website/src/pages/02-login-and-register/` | `backend-server/feature-controllers/authController.js` |
| **My Messes / Join Code** (`/messes`) | `frontend-website/src/pages/03-my-messes/` | `backend-server/feature-controllers/messController.js` |
| **Dashboard** (`/dashboard`) | `frontend-website/src/pages/04-dashboard/` | `backend-server/business-services/monthlyMealCalculation.js` |
| **Members & Member History** (`/members`) | `frontend-website/src/pages/05-members/` | `backend-server/feature-controllers/memberController.js` |
| **Meal Management** (`/meals`) | `frontend-website/src/pages/06-meal-management/` | `backend-server/feature-controllers/mealController.js` |
| **Meal Cost / Bazar & AI Parser** (`/meal-cost`) | `frontend-website/src/pages/07-meal-cost-bazar/` | `backend-server/feature-controllers/mealCostBazarController.js` |
| **Bazar Schedule** (`/schedule`) | `frontend-website/src/pages/08-bazar-schedule/` | `backend-server/feature-controllers/bazarScheduleController.js` |
| **Deposits & Online Payments** (`/deposits`) | `frontend-website/src/pages/09-deposits-and-payments/` | `backend-server/feature-controllers/paymentController.js` & `depositAndAdjustmentController.js` |
| **Weekend Polls** (`/polls`) | `frontend-website/src/pages/10-weekend-polls/` | `backend-server/feature-controllers/weekendPollController.js` |
| **AI Mess Assistant** (`/ai-assistant`) | `frontend-website/src/pages/11-ai-assistant/` | `backend-server/feature-controllers/aiAssistantController.js` |
| **Live Database Explorer** (`/db-explorer`) | `frontend-website/src/pages/12-database-explorer/` | `backend-server/feature-controllers/databaseExplorerController.js` |
| **Notifications** (`/notifications`) | `frontend-website/src/pages/13-notifications/` | `backend-server/feature-controllers/notificationController.js` |
| **Mess Settings** (`/settings`) | `frontend-website/src/pages/14-mess-settings/` | `backend-server/feature-controllers/messController.js` |
| **Profile & Password** (`/profile`) | `frontend-website/src/pages/15-user-profile/` | `backend-server/feature-controllers/authController.js` |

---

## Common Live Edits Sir Might Ask During Presentation

- **Change any PDF report or Print layout** → `frontend-website/src/helpers/pdfReportGenerator.js`
- **Change validation rules (BD phone, card, TrxID, amount, password)** → `frontend-website/src/helpers/formValidationRules.js` AND `backend-server/validation-and-helpers/inputValidationRules.js`
- **Change payment gateway options or demo OTP (`123456`)** → `frontend-website/src/pages/09-deposits-and-payments/OnlinePaymentCheckoutPopup.jsx` AND `backend-server/feature-controllers/paymentController.js`
- **Change Meal Rate calculation (`full = 1`, `half = 0.5`)** → `backend-server/business-services/monthlyMealCalculation.js`
- **Change MongoDB Database URL (`MONGO_URI`)** → `backend-server/.env`
- **Change Database Tables (12 Schemas)** → `backend-server/database-models/`
- **Change Demo Users / Sample Data** → `backend-server/demo-data-seeder/seedDemoDatabase.js` (then run `npm run seed`)
