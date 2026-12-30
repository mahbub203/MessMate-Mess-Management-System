# Server Validation & Helpers (`validation-and-helpers/`)

- **`inputValidationRules.js`**: **All backend validation rules** — BD 11-digit phone numbers (`013–019`), 16-digit card/expiry/CVV, `TrxID` format, amount limits (`৳1–৳500,000`), valid dates, and password rules.
- **`httpErrorHelper.js`**: Helper to throw clean HTTP errors.
- **`inviteCodeGenerator.js`**: Creates random 8-letter mess invite codes.
