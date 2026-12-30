# Frontend Folder Guide (`messmate-client/src/`)

Open the exact folder below whenever Sir asks to inspect or modify frontend UI, PDFs, validation, or pages:

| Folder / File | What lives here | When to open it |
|---|---|---|
| `Routes/Routes.jsx` | Every frontend URL route (`/dashboard`, `/deposits`, `/meal-cost`, `/ai-assistant`, `/db-explorer`) | Add/rename a page route |
| `Layout/Sidebar.jsx` | Left navigation menu & mess switcher | Rename/add/reorder sidebar menu items |
| `utils/pdfReports.js` | **All 4 PDF & Print Generators:** Monthly Statement, Payment Receipt, Bazar Ledger, Member Bill | Change PDF title, columns, signature lines, or print layout |
| `utils/validate.js` | **Client-side Validation:** BD phone, card/expiry/CVV, `TrxID`, amount bounds, password rules | Change live form validation rules/messages |
| `utils/format.js` | Taka (`৳`) money formatting & date formatting | Change currency or date format |
| `api/` | Axios API call files (`paymentApi.js`, `aiApi.js`, `dbApi.js`, `bazarApi.js`, `depositApi.js`, etc.) | Check or change backend API URLs |
| `components/` | Shared reusable UI (`FormField.jsx`, `Modal.jsx`, `Badge.jsx`, `StatCard.jsx`, `PageHead.jsx`) | Change shared button/input/modal styles |
| `pages/Dashboard/` | Dashboard KPIs + Monthly PDF & Print buttons | Edit Dashboard cards or summary |
| `pages/Deposits/` | Deposits table, adjustments, balances | Edit Deposits & Statements UI |
| `pages/Deposits/payments/` | **Payment Gateway Checkout (`PaymentCheckoutModal.jsx`), Manual `TrxID` Form (`ManualPaymentModal.jsx`), Verification Table (`PaymentTable.jsx`)** | Edit bKash/Nagad/Rocket/Card checkout or approval buttons |
| `pages/Bazar/` | Meal Cost page (`Bazar.jsx`) & Add/Edit Modal with **AI Bazar Parser** (`BazarModal.jsx`) | Edit Meal Cost table or AI Bazar Auto-Fill |
| `pages/AiAssistant/` | **AI Mess Assistant** (`AiAssistant.jsx`) — forecast cards, category bars, chat & 1-click AI poll | Edit AI page UI or quick prompt buttons |
| `pages/DbExplorer/` | **Live MongoDB Database Explorer** (`DbExplorer.jsx`) — 12 collections, schemas, Table/JSON viewer | Edit Database Explorer UI |
| `pages/Meals/`, `Members/`, `Polls/`, `Schedule/`, `Settings/`, `Auth/` | Core mess modules & Login/Register | Edit any specific feature screen |
