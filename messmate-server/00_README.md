# Backend Folder Guide (`messmate-server/`)

Open the exact folder below whenever Sir asks to inspect or modify backend code:

| Folder / File | What lives here | When to open it |
|---|---|---|
| `index.js` | Express app setup, CORS, middleware, all `/api/...` mounts | Change port, CORS, or global middleware |
| `config/db.js` | MongoDB connection (`mongoose.connect(MONGO_URI)`) | Show database connection logic |
| `.env` | `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, optional `GEMINI_API_KEY` | Change MongoDB URI or add Gemini API key |
| `models/` | **12 Mongoose Schemas** (`User`, `Mess`, `Membership`, `Meal`, `Bazar`, `Deposit`, `Payment`, `Adjustment`, `Schedule`, `Poll`, `JoinRequest`, `Notification`) | Add/edit database columns or indexes |
| `routes/` | REST API URLs (one file per module) | Change endpoint URL or manager/member access |
| `controllers/` | **All CRUD & Feature Logic:**<br>• `paymentController.js` — Online gateway checkout (OTP `123456`) + manual `TrxID` approve/reject<br>• `depositController.js` — Deposits & adjustments CRUD<br>• `bazarController.js` — Meal cost (bazar) CRUD<br>• `mealController.js` — Daily meals CRUD<br>• `aiController.js` — AI forecast, English/Banglish chat & bazar text parser<br>• `dbController.js` — Live MongoDB Database Explorer API | Edit any API behavior, OTP, AI prompt, or CRUD rule |
| `utils/validate.js` | **Server-side Validation:** BD phone (`013–019`), 16-digit card/expiry/CVV, `TrxID`, amount bounds, password rules | Change validation rules or error messages |
| `services/monthCalc.js` | **Meal Rate Formula:** `Meal Rate = Total Bazar / Total Units`, `Balance = Deposits + Adjustments - Cost` | Change monthly calculation math |
| `middleware/auth.js` | JWT login check (`requireAuth`), member check (`requireMessMember`), manager guard (`requireManager`) | Show authentication & role-based security |
| `seed/seed.js` | Demo data generator (`npm run seed`) | Change demo users, amounts, or sample records |
