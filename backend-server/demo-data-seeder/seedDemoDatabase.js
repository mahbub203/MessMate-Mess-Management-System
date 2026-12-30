/* ============================================================================
 * FILE: backend-server/demo-data-seeder/seedDemoDatabase.js
 * WHAT THIS FILE DOES: Demo database generator (`npm run seed`). Clears the MongoDB database and fills it with Green View Mess, 10 demo users (password: 123456), meals, bazar costs, deposits, payments, schedule, polls, and notifications.
 * CONNECTED TO: MongoDB (MONGO_URI in backend-server/.env)
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Demo user names, emails, or default password (PASSWORD = '123456')
 *   - Demo mess name ('Green View Mess'), address, or invite code ('GREEN888')
 *   - Sample bazar items and deposit amounts
 * ============================================================================ */

// seed/seed.js
// Fills the database with demo data. Run: npm run seed
// WARNING: it first deletes everything in the database named in MONGO_URI.

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../database-connection/connectMongoDB");
const models = require("../database-models");

const PASSWORD = "123456";
const PEOPLE = [
  // The first 8 are in the mess. Rahim is the manager.
  ["Rahim Uddin", "rahim", "B+"], ["Karim Hossain", "karim", "O+"],
  ["Sabbir Ahmed", "sabbir", "A+"], ["Tanvir Islam", "tanvir", "AB+"],
  ["Mehedi Hasan", "mehedi", "O+"], ["Arif Chowdhury", "arif", ""],
  ["Nayeem Rahman", "nayeem", "B-"], ["Shakil Khan", "shakil", "A+"],
  // These two are waiting for approval
  ["Tania Akter", "tania", "O-"], ["Imran Kabir", "imran", ""],
];
const BAZAR_ITEMS = [
  "Rice, lentils, soybean oil", "Chicken, potato, vegetables", "Rui fish, onion, garlic",
  "Eggs, spices, vegetables", "Beef, rice, salad items",
];
const BAZAR_AMOUNTS = [2500, 1850, 1420, 780, 2350, 300, 1640, 2100, 960];
// One amount per member. Mehedi paid too little, so the demo also shows a due.
const DEPOSIT_AMOUNTS = [2500, 3000, 3500, 4000, 1000, 3000, 3500, 4000];

// ---------- Date helpers ----------

// Date -> "2026-12-09"
function dateText(date) {
  const two = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

// A day before or after today, at the given hour
function daysFromToday(days, hour = 20) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, 0, 0, 0);
  return date;
}

// ---------- Monthly records: meals, bazar and deposits ----------

// Builds the records from the 1st of last month until today
function buildRecords(mess, members, manager) {
  const meals = [], bazar = [], deposits = [];
  const today = dateText(new Date());
  const day = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1);

  for (let dayNumber = 0; dateText(day) <= today; dayNumber++, day.setDate(day.getDate() + 1)) {
    const date = dateText(day);

    members.forEach((user, index) => {
      // A fixed pattern instead of random numbers, so every seed looks the same
      ["breakfast", "lunch", "dinner"].forEach((type, typeIndex) => {
        if (date === today && (type === "dinner" || index === 7)) return; // not entered yet, or away
        const pattern = (dayNumber * 7 + index * 3 + typeIndex * 5) % 10;
        let status = "full";
        if (type === "breakfast" && pattern < 3) return; // no record = 0
        if (type === "breakfast" && pattern < 5) status = "half";
        if (type === "lunch" && pattern === 1) status = "half";
        if (type !== "breakfast" && pattern === 0) status = "none";
        const guest = type === "dinner" && (dayNumber + index) % 13 === 0 ? 1 : 0;
        meals.push({ mess, user, date, type, status, guest, note: guest ? "Guest meal" : "" });
      });

      // One deposit per member each month, on the 1st to 4th day
      if (day.getDate() === 1 + (index % 4)) {
        const method = ["Cash", "bKash", "Nagad", "Bank"][index % 4];
        deposits.push({
          mess, user, date, method,
          amount: DEPOSIT_AMOUNTS[index],
          reference: method === "Cash" ? "" : `TXN${48210 + index * 37 + dayNumber}`,
        });
      }
    });

    // Bazar every second day, members take turns
    if (dayNumber % 2 === 0) {
      const turn = dayNumber / 2;
      bazar.push({
        mess, date, createdBy: manager,
        purchaser: members[turn % members.length],
        description: BAZAR_ITEMS[turn % BAZAR_ITEMS.length],
        amount: BAZAR_AMOUNTS[turn % BAZAR_AMOUNTS.length],
      });
    }
  }
  return { meals, bazar, deposits };
}

// ---------- Bazar schedule ----------

// A bazar day every second day, from 8 days ago until 8 days ahead. One old day was missed.
function buildSchedule(mess, members, manager) {
  const schedule = [];
  for (let days = -8; days <= 8; days += 2) {
    const turn = schedule.length;
    schedule.push({
      mess, createdBy: manager,
      member: members[turn % members.length],
      date: dateText(daysFromToday(days)),
      note: turn % 3 === 0 ? "Fish day" : "",
      done: days < 0 && days !== -4,
    });
  }
  return schedule;
}

// ---------- Polls and notifications ----------

function buildPolls(mess, members, manager) {
  const votes = (choices) => choices.map(([person, optionIndex]) => ({ user: members[person], optionIndex }));
  const options = (...texts) => texts.map((text) => ({ text }));
  return [
    {
      mess, createdBy: manager, title: "Last Weekend Special Lunch", status: "closed",
      createdAt: daysFromToday(-9), deadline: daysFromToday(-6),
      options: options("Morog Polao", "Hilsa Fish with Rice", "Beef Bhuna Khichuri"),
      votes: votes([[0, 0], [1, 0], [2, 2], [3, 0], [4, 1], [5, 0], [6, 2], [7, 1]]),
    },
    {
      mess, createdBy: manager, title: "Friday Special Dinner", status: "open",
      createdAt: daysFromToday(-1), deadline: daysFromToday(3),
      options: options("Kacchi Biryani", "Beef Tehari", "Chicken Roast with Polao", "Khichuri with Beef"),
      votes: votes([[2, 0], [3, 1], [4, 0]]),
    },
  ];
}

function buildNotifications(mess, members, manager) {
  const list = [
    ["Tania Akter", -1], ["Imran Kabir", 0],
  ].map(([name, days]) => ({
    user: manager, mess, type: "Membership", title: "New membership request",
    message: `${name} wants to join Green View Mess.`, createdAt: daysFromToday(days, 0),
  }));
  members.forEach((user, index) => {
    list.push({
      user, mess, type: "Poll", title: "Weekend poll results", read: true,
      message: "Last Weekend Special Lunch: Morog Polao won.", createdAt: daysFromToday(-6),
    });
    list.push({
      user, mess, type: "Poll", title: "New weekend poll", read: index % 3 === 2,
      message: "Vote now: Friday Special Dinner.", createdAt: daysFromToday(-1),
    });
  });
  return list;
}

// ---------- Run ----------

async function seed() {
  await connectDB();
  console.log(`Clearing database "${mongoose.connection.name}"...`);
  for (const model of Object.values(models)) await model.deleteMany({});

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const users = await models.User.insertMany(
    PEOPLE.map(([name, email, bloodGroup], index) => ({
      name, email: `${email}@example.com`, bloodGroup, passwordHash, phone: `01711-00000${index}`,
    }))
  );
  const ids = users.map((user) => user._id);
  const members = ids.slice(0, 8);
  const manager = members[0];

  const mess = await models.Mess.create({
    name: "Green View Mess",
    address: "House 12, Road 5, Mirpur 10, Dhaka",
    description: "Student mess near Mirpur 10 circle.",
    inviteCode: "GREEN888",
    createdBy: manager,
  });
  await models.Membership.insertMany(
    members.map((user, index) => ({
      mess: mess._id, user,
      role: index === 0 ? "manager" : "member",
      joinedAt: daysFromToday(-90 + index),
      mealOn: index !== 7, // Shakil is away
    }))
  );
  await models.JoinRequest.insertMany([
    { mess: mess._id, user: ids[8], createdAt: daysFromToday(-1, 0) },
    { mess: mess._id, user: ids[9], createdAt: daysFromToday(0, 0) },
  ]);

  const { meals, bazar, deposits } = buildRecords(mess._id, members, manager);
  await models.Meal.insertMany(meals);
  await models.Bazar.insertMany(bazar);
  await models.Schedule.insertMany(buildSchedule(mess._id, members, manager));
  const savedDeposits = await models.Deposit.insertMany(deposits);

  // Mirror non-cash deposits as verified payment transactions + one pending bKash submission from Mehedi
  const seededPayments = savedDeposits
    .filter((dep) => dep.reference)
    .map((dep, idx) => ({
      mess: mess._id,
      user: dep.user,
      deposit: dep._id,
      amount: dep.amount,
      date: dep.date,
      method: dep.method,
      mode: idx % 2 === 0 ? "gateway" : "manual",
      senderAccount: dep.method === "Bank" ? "DBBL-11029384" : `0171100000${(idx % 7) + 1}`,
      trxId: dep.reference,
      status: "Verified",
      note: idx % 2 === 0 ? `Online ${dep.method} gateway checkout` : "Monthly mess deposit",
      reviewNote: "Verified",
      reviewedBy: manager,
    }));
  seededPayments.push({
    mess: mess._id,
    user: members[4], // Mehedi Hasan (has due balance)
    amount: 1500,
    date: dateText(new Date()),
    method: "bKash",
    mode: "manual",
    senderAccount: "01711000004",
    trxId: "BKS948271MHD",
    status: "Pending",
    note: "Clearing December mess due via bKash Send Money",
  });
  await models.Payment.insertMany(seededPayments);

  await models.Poll.insertMany(buildPolls(mess._id, members, manager));
  await models.Notification.insertMany(buildNotifications(mess._id, members, manager));

  console.log(`\nDemo data is ready. Password for everyone: ${PASSWORD}`);
  console.log("  Manager:              rahim@example.com");
  console.log("  Member:               karim@example.com");
  console.log("  Waiting for approval: tania@example.com, imran@example.com");
  console.log(`  Invitation code:      ${mess.inviteCode}`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
