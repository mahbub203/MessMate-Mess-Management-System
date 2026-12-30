/* ============================================================================
 * FILE: backend-server/database-models/index.js
 * WHAT THIS FILE DOES: Central index that loads and exports all 12 MongoDB database models (tables) in one place.
 * CONNECTED TO: Every *Model.js file in backend-server/database-models/
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Register any new MongoDB model here if you add a 13th database collection.
 * ============================================================================ */

// models/index.js
// One place to import every model from.

module.exports = {
  User: require("./UserModel"),
  Mess: require("./MessModel"),
  Membership: require("./MembershipModel"),
  JoinRequest: require("./JoinRequestModel"),
  Meal: require("./MealModel"),
  Bazar: require("./BazarModel"),
  Schedule: require("./ScheduleModel"),
  Deposit: require("./DepositModel"),
  Payment: require("./PaymentModel"),
  Adjustment: require("./AdjustmentModel"),
  Poll: require("./PollModel"),
  Notification: require("./NotificationModel"),
};
