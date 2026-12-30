# Backend Server (`backend-server/`)

This folder is the **brain & database layer** of the website (Node.js + Express + MongoDB).
If you want to change **how the website looks**, go to `frontend-website/` instead.

| Folder / File | Plain-English Purpose |
|---|---|
| `server.js` | Starts the backend server and connects all API URLs |
| `.env` | Secret settings: `PORT`, `MONGO_URI` (MongoDB address), `JWT_SECRET`, optional `GEMINI_API_KEY` |
| `database-connection/` | Connects the server to MongoDB |
| `database-models/` | All **12 MongoDB database tables (schemas)** |
| `api-routes/` | All backend API URLs (`/api/...`) and who is allowed to call them |
| `feature-controllers/` | The main logic for every feature (Payments, CRUD, AI Assistant, Database Explorer, Meals, Polls) |
| `security-middleware/` | Login token verification and Manager-only protection |
| `business-services/` | Core calculations (like the **Meal Rate** formula) |
| `validation-and-helpers/` | **Server-side input validation** (BD phone, Card, TrxID, Amount, Password) |
| `demo-data-seeder/` | Script (`npm run seed`) that creates demo accounts and sample records |
