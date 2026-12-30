# Security Middleware (`security-middleware/`)

- **`authGuardMiddleware.js`**: Checks that a visitor has a valid JWT login token, belongs to the mess, and is a Manager when required.
- **`errorHandlerMiddleware.js`**: Sends clean JSON error messages whenever validation or a database query fails.
