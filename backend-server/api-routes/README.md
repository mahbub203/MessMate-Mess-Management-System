# Backend API Routes (`api-routes/`)

Each file maps a feature's HTTP URLs (`GET`, `POST`, `PATCH`, `DELETE`) to its controller in `feature-controllers/`.
- **`messRoutes.js`** is the central router that connects every mess feature under `/api/messes/:messId/...`.
- Look for `requireManager` to see which actions are restricted to the Mess Manager.
