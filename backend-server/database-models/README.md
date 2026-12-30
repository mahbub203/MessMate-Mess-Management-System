# MongoDB Database Models (`database-models/`)

Every file here defines **one MongoDB collection (table)** and its columns/fields:

- `UserModel.js` → `users` (name, email, hashed password, phone, blood group)
- `MessModel.js` → `messes` (mess name, address, invite code)
- `MembershipModel.js` → `memberships` (member/manager roles, Meal ON/OFF)
- `JoinRequestModel.js` → `joinrequests` (pending invite-code join requests)
- `MealModel.js` → `meals` (daily breakfast, lunch, dinner, guest meals)
- `BazarModel.js` → `bazars` (daily grocery / meal cost expenses)
- `ScheduleModel.js` → `schedules` (bazar duty dates & done status)
- `DepositModel.js` → `deposits` (verified deposits + allowed payment methods)
- `PaymentModel.js` → `payments` (online gateway checkouts & manual TrxID claims)
- `AdjustmentModel.js` → `adjustments` (manager balance adjustments)
- `PollModel.js` → `polls` (weekend special menu polls & votes)
- `NotificationModel.js` → `notifications` (user alert messages)
