# Website URL Routes (`routes/`)

- **`AppRoutes.jsx`**: Connects every URL path (like `/dashboard`, `/deposits`, `/ai-assistant`, `/db-explorer`) to its page file in `pages/`.
- **`RequireLogin.jsx`**: Redirects logged-out users to `/login`.
- **`GuestsOnly.jsx`**: Redirects logged-in users away from `/login` and `/register`.
