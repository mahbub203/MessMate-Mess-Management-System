# MessMate - Mess Management System

A university CSE practicum project. MessMate keeps the accounts of a shared mess in one place:
members, daily meals, meal costs, deposits, the monthly meal rate and weekend polls.

**Stack:** MongoDB (Mongoose), Express, React (Vite), Node. Styling: Tailwind CSS + daisyUI. Login: JWT + bcrypt. PDF: jsPDF + AutoTable. AI: Google Gemini (`@google/genai` `gemini-3.8-flash`) + Built-in Smart Live Analytics Engine.

## Key Features

- **Full CRUD Operations:** Messes, Members, Daily Meals, Meal Costs (Bazar), Bazar Schedules, Deposits, Payment Transactions, Balance Adjustments, Weekend Polls, and Notifications.
- **Digital Payment & Transaction Settlement:**
  - **Online Payment Gateway Checkout:** Simulated instant checkout for `bKash`, `Nagad`, `Rocket`, and `Visa/MasterCard` with wallet/card validation, 6-digit OTP verification (demo OTP: `123456`), unique receipt `TrxID`, and atomic deposit settlement.
  - **Manual TrxID Verification Workflow:** Members can submit/edit/delete `Pending` payment claims (`TrxID` + sender account); managers can **Approve** (auto-credits deposit) or **Reject** (with reason), with duplicate `TrxID` prevention.
- **Multi-Layer Validation:** Real-time inline client validation mirrored by strict Express/Mongoose server validation (BD 11-digit mobile numbers `013`–`019`, 16-digit card/expiry/CVV checks, unique alphanumeric `TrxID`, amount bounds, date/month checks, and password strength rules).
- **Printable & Downloadable PDFs:**
  - **Monthly Financial & Meal Statement PDF** (Download `.pdf` & Print A4 Sheet from Dashboard / Deposits)
  - **Official Payment & Deposit Receipt Voucher PDF** (Download `.pdf` & Print Receipt on every payment/deposit)
  - **Meal Cost (Bazar) Expense Ledger PDF** (Download `.pdf` & Print from Meal Cost)
  - **Individual Member Monthly Bill PDF** (Download `.pdf` & Print from Member History)
- **AI-Integrated Features (`AI Assistant` & Smart Bazar Parser):**
  - Month-end bazar expense, meal-rate, and cash-buffer forecasting from live MongoDB records
  - AI bazar category breakdown (`Protein`, `Staples`, `Vegetables & Spices`) & due risk audit
  - Interactive conversational AI chat supporting **English & Banglish** queries grounded in live mess accounts
  - 1-click **AI Weekend Menu Poll Generator** & **AI Smart Bazar Receipt Parser** inside *Add Meal Cost*

## Quick Start (Runnable in 3 Commands)

You need **Node.js 20.19+** and a running **MongoDB** (local MongoDB Community Server or a free MongoDB Atlas `MONGO_URI`).

```bash
npm run setup          # installs all packages & auto-creates server/client .env files
npm run seed           # populates demo data (WARNING: clears the target MONGO_URI database first)
npm run dev            # starts Express API (port 5000) and Vite React client (port 5173)
```

Open http://localhost:5173 (or your configured `VITE_PORT`).

### Production / Cloud Deployment (Render, Railway, VPS)

```bash
npm run install:all && npm run build
NODE_ENV=production npm start
```
When `NODE_ENV=production`, `messmate-server` serves both `/api` and the compiled React SPA from `messmate-client/dist`.

## Environment variables

| File | Name | Meaning |
|---|---|---|
| server | `PORT` | Port of the API (5000) |
| server | `MONGO_URI` | MongoDB address with the database name |
| server | `JWT_SECRET` | Long random text that signs the login tokens |
| server | `CLIENT_URL` | Address of the React app (allowed by CORS) |
| client | `VITE_API_URL` | Address of the API, ending in `/api` |

## Password rules

A new password needs 8 to 72 characters, with at least one letter and one number. The browser
shows the rules while typing, and the server checks them again (`messmate-server/utils/validate.js`).
The demo accounts were made by the seed script, so they still sign in with `123456`.

## Demo logins (password `123456`)

| Who | Email |
|---|---|
| Manager | rahim@example.com |
| Member | karim@example.com |
| Waiting for approval | tania@example.com, imran@example.com |

Invitation code of Green View Mess: `GREEN888`

## Folders (Beginner-Friendly Page-by-Page Structure)

Every folder includes a plain-English `README.md`, and every code file has a top header comment explaining what it does and what you can safely edit. See **`00_START_HERE_HOW_TO_EDIT.md`** for a quick jump map.

```
backend-server/
  server.js                 starts the Express API server
  database-connection/      connectMongoDB.js (MongoDB connection)
  database-models/          12 Mongoose models (UserModel, PaymentModel, MealModel, BazarModel...)
  api-routes/               REST API URLs, one file per feature
  feature-controllers/      CRUD, Payment Gateway, AI Assistant & Database Explorer logic
  security-middleware/      JWT login check, manager guard & error handler
  business-services/        monthlyMealCalculation.js (meal rate, cost, balance), polls, notifications
  validation-and-helpers/   inputValidationRules.js (BD phone, card, TrxID, amount, password)
  demo-data-seeder/         seedDemoDatabase.js (demo data)
frontend-website/src/
  pages/                    16 numbered page folders (01-home-landing ... 16-not-found)
  layout/                   SidebarMenu, TopHeaderBar, MessAppLayout, PublicLayout
  routes/                   AppRoutes, RequireLogin, GuestsOnly
  shared-components/        reusable UI building blocks (FormInputField, PopupModalBox, StatusBadge...)
  api-connections/          Axios clients calling backend-server
  context-and-hooks/        AuthContext, MessContext, useFetch, useForm
  helpers/                  pdfReportGenerator.js, formValidationRules.js, moneyAndDateFormat.js
```

## Membership rule

A person can be an ordinary member of only one mess at a time, and must leave it to join another.
They can also create and manage any number of messes. The check is `isMemberElsewhere` in
`messmate-server/services/memberService.js`.

## Month calculation (`messmate-server/services/monthCalc.js`)

- Meal units: full = 1, half = 0.5, none = 0. Guest meals are added to the host member.
- Meal rate = total meal cost / total units. With 0 units it is "Not available".
- Cost = member's units x meal rate
- Balance = deposits + adjustments - cost. Every month is calculated on its own.

Example: meal cost ৳30,000 and 600 units give a rate of ৳50. A member with 45 units costs ৳2,250.
With ৳3,000 deposits the balance is ৳750.

## API

All addresses start with `/api`. Except for the first three, every request needs the header
`Authorization: Bearer <token>`. Errors look like `{ "message": "..." }`.

| Method | Address | Who | What |
|---|---|---|---|
| POST | `/auth/register` | everyone | Create an account |
| POST | `/auth/login` | everyone | Sign in |
| POST | `/auth/forgot-password` | everyone | Demo message only |
| GET | `/auth/me` | user | Logged-in user |
| PATCH | `/auth/profile`, `/auth/password` | user | Edit profile, change password |
| GET, POST | `/messes` | user | My messes, create a mess |
| GET, POST | `/join-requests` | user | My requests, ask to join with a code |
| GET | `/notifications`, `/notifications/unread-count` | user | Own notifications |
| PATCH | `/notifications/read-all`, `/notifications/:id/read` | user | Mark as read |
| DELETE | `/notifications/:id` | user | Delete one |

The next addresses start with `/messes/:messId`.

| Method | Address | Who | What |
|---|---|---|---|
| GET | `/` | member | Mess details |
| PATCH, DELETE | `/` | manager | Edit, delete the mess |
| GET | `/months`, `/summary?month=` | member | Months with records, month calculation |
| POST, DELETE | `/invite` | manager | New code, revoke code |
| POST | `/transfer` | manager | Make another member the manager |
| POST | `/leave` | member | Leave (not possible for the manager) |
| GET | `/requests` | manager | Pending join requests |
| PATCH | `/requests/:requestId` | manager | Approve or reject |
| GET | `/members?month=` | member | Member list |
| POST | `/members` | manager | Add a member |
| DELETE | `/members/:userId` | manager | Remove a member |
| PATCH | `/members/:userId/meal-on` | manager, or self | Meal on/off |
| GET | `/members/:userId/history?month=` | manager, or self | Meals and deposits |
| GET | `/meals/day?date=`, `/meals/history?month=` | member | One day, all days of a month |
| PUT | `/meals/day` | manager | Save the whole day |
| GET | `/bazar?month=&date=&purchaser=` | member | Meal cost list |
| POST, PATCH, DELETE | `/bazar`, `/bazar/:id` | manager | Add, edit, delete |
| GET | `/schedule` | member | Bazar schedule |
| POST | `/schedule`, `/schedule/auto` | manager | Assign one day, auto-assign 2 weeks |
| PATCH, DELETE | `/schedule/:id`, `/schedule/:id/done` (PATCH only) | manager | Edit, delete, mark as done |
| GET | `/deposits?month=`, `/adjustments?month=` | member | Members get only their own |
| POST, PATCH, DELETE | `/deposits`, `/deposits/:id` | manager | Add, edit, delete |
| POST, PATCH, DELETE | `/adjustments`, `/adjustments/:id` | manager | Add, edit, delete |
| GET | `/polls` | member | Polls (drafts only for the manager) |
| POST | `/polls/:id/vote` | member | Vote or change the vote |
| POST | `/polls`, `/polls/:id/publish`, `/polls/:id/close` | manager | Create, publish, close |
| DELETE | `/polls/:id` | manager | Delete a draft or closed poll |
