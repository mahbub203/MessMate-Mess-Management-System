/* ============================================================================
 * FILE: backend-server/feature-controllers/aiAssistantController.js
 * WHAT THIS FILE DOES: Powers all 3 AI features: (1) Month-End Financial Forecast & Bazar Category Breakdown, (2) English/Banglish AI Chat grounded in live MongoDB data, (3) Smart Bazar Text Parser. Uses Gemini 3.8 Flash when GEMINI_API_KEY is set, with built-in live analytics fallback.
 * CONNECTED TO: 11-ai-assistant/AiAssistantPage.jsx and 07-meal-cost-bazar/AddEditMealCostPopup.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - GEMINI_MODEL name or AI system prompt instructions
 *   - Bazar category keywords (chicken/fish/rice/vegetables)
 *   - Weekly meal menu plan suggestions or weekend poll suggestions
 * ============================================================================ */

// controllers/aiController.js
// AI-powered mess financial insights, natural-language Q&A (English/Banglish), and smart bazar receipt parsing.
// Uses Google Gemini (`gemini-3.8-flash` via `@google/genai`) when GEMINI_API_KEY is set, with a built-in
// live-data analytics & NLP engine fallback so the project works out-of-the-box without requiring API keys.

const { Bazar, Payment, Membership } = require("../database-models");
const httpError = require("../validation-and-helpers/httpErrorHelper");
const { text, checkMonth } = require("../validation-and-helpers/inputValidationRules");
const { calculateMonth, inMonth } = require("../business-services/monthlyMealCalculation");

const GEMINI_MODEL = "gemini-3.8-flash";

let cachedClient = null;
async function getGeminiClient() {
  const apiKey = text(process.env.GEMINI_API_KEY);
  if (!apiKey) return null;
  if (!cachedClient) {
    const { GoogleGenAI } = await import("@google/genai");
    cachedClient = new GoogleGenAI({ apiKey });
  }
  return cachedClient;
}

function money(val) {
  if (val === null || val === undefined) return "N/A";
  const rounded = Math.round(Number(val) * 100) / 100;
  return `${rounded < 0 ? "-" : ""}৳${Math.abs(rounded).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;
}

function daysInMonth(monthText) {
  const [y, m] = monthText.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

function categorizeBazar(bazarList) {
  const buckets = {
    "Protein (Fish, Meat, Eggs)": 0,
    "Staples (Rice, Lentils, Oil)": 0,
    "Vegetables & Spices": 0,
    "Other Groceries": 0,
  };
  bazarList.forEach((item) => {
    const d = (item.description || "").toLowerCase();
    if (/(chicken|beef|mutton|fish|rui|hilsha|hilsa|egg|meat|murgi|goru|mach|dim)/.test(d)) {
      buckets["Protein (Fish, Meat, Eggs)"] += item.amount;
    } else if (/(rice|lentil|dal|oil|chal|soybean|ata|flour)/.test(d)) {
      buckets["Staples (Rice, Lentils, Oil)"] += item.amount;
    } else if (/(veg|potato|onion|garlic|spice|salad|alu|peyaj|morich|sabji)/.test(d)) {
      buckets["Vegetables & Spices"] += item.amount;
    } else {
      buckets["Other Groceries"] += item.amount;
    }
  });
  const total = bazarList.reduce((s, b) => s + b.amount, 0) || 1;
  return Object.entries(buckets)
    .filter(([, amt]) => amt > 0)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount),
      percent: Math.round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);
}

async function buildLiveSnapshot(mess, month, currentUser) {
  const [summary, bazar, pendingPayments, memberships] = await Promise.all([
    calculateMonth(mess._id, month),
    Bazar.find({ mess: mess._id, date: inMonth(month) }).sort("-date").populate("purchaser", "name").lean(),
    Payment.find({ mess: mess._id, status: "Pending" }).populate("user", "name").lean(),
    Membership.find({ mess: mess._id }).lean(),
  ]);

  const totalDays = daysInMonth(month);
  const now = new Date();
  const currentYm = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const elapsedDays = month === currentYm ? Math.max(1, now.getDate()) : Math.max(1, summary.mealDays || totalDays);

  const avgDailyBazar = summary.totalBazar / elapsedDays;
  const avgDailyUnits = summary.totalUnits / elapsedDays;
  const projectedBazar = Math.round(avgDailyBazar * totalDays);
  const projectedUnits = Math.round(avgDailyUnits * totalDays * 10) / 10;
  const projectedMealRate = projectedUnits > 0 ? Math.round((projectedBazar / projectedUnits) * 100) / 100 : summary.mealRate;
  const projectedCashGap = Math.round(summary.totalDeposits - projectedBazar);

  const dues = summary.members
    .filter((m) => m.balance !== null && m.balance < -1)
    .sort((a, b) => a.balance - b.balance);

  const mealOffCount = memberships.filter((m) => !m.mealOn).length;
  const categories = categorizeBazar(bazar);
  const myRow = summary.members.find((m) => m.userId === String(currentUser._id));

  const rate = summary.mealRate || 45;
  const suggestedPoll =
    rate > 52
      ? {
          title: "Budget-Smart Weekend Special Dinner",
          rationale: `Current meal rate is ${money(rate)}; these crowd-favorite specials keep per-head cost balanced.`,
          options: ["Egg & Chicken Polao", "Bhuna Khichuri with Egg & Beguni", "Morog Polao (Budget Pack)"],
        }
      : {
          title: "Weekend Feast Special Menu",
          rationale: `Healthy meal rate (${money(rate)}) leaves room for a festive weekend meal within budget.`,
          options: ["Chicken Roast with Chinigura Polao", "Beef Tehari with Borhani", "Rui Dopiaza & Bhuna Khichuri"],
        };

  return {
    messName: mess.name,
    month,
    summary,
    bazar,
    categories,
    dues,
    pendingPayments,
    mealOffCount,
    myRow,
    forecast: {
      elapsedDays,
      totalDays,
      avgDailyBazar: Math.round(avgDailyBazar),
      projectedBazar,
      projectedUnits,
      projectedMealRate,
      projectedCashGap,
    },
    suggestedPoll,
  };
}

function buildDeterministicInsights(snap) {
  const { summary, dues, pendingPayments, forecast, categories } = snap;
  const totalDue = dues.reduce((sum, m) => sum + Math.abs(m.balance), 0);

  const headline =
    summary.totalUnits === 0
      ? `No meals have been logged for ${snap.month} yet. Start recording daily meals and bazar expenses to unlock meal-rate forecasting.`
      : `${snap.messName} is running at a ${money(summary.mealRate)} meal rate across ${summary.totalUnits} meal units, with month-end bazar projected around ${money(forecast.projectedBazar)}.`;

  const recommendations = [];
  if (dues.length > 0) {
    const names = dues.slice(0, 3).map((d) => `${d.name} (${money(Math.abs(d.balance))})`).join(", ");
    recommendations.push(
      `Collect ${money(totalDue)} in outstanding dues from ${dues.length} member${dues.length > 1 ? "s" : ""}: ${names}.`
    );
  } else {
    recommendations.push("All member balances are currently positive — zero due risk right now.");
  }

  if (forecast.projectedCashGap < 0) {
    recommendations.push(
      `Projected month-end bazar (${money(forecast.projectedBazar)}) exceeds current deposits (${money(summary.totalDeposits)}) by ${money(Math.abs(forecast.projectedCashGap))}. Request top-up deposits early.`
    );
  } else {
    recommendations.push(
      `Cash reserve is healthy: deposits cover projected month-end bazar with an estimated ${money(forecast.projectedCashGap)} buffer.`
    );
  }

  if (categories.length > 0) {
    recommendations.push(
      `Top cost driver is ${categories[0].category} at ${categories[0].percent}% (${money(categories[0].amount)}) of total bazar spend.`
    );
  }

  if (pendingPayments.length > 0) {
    recommendations.push(
      `${pendingPayments.length} submitted payment transaction${pendingPayments.length > 1 ? "s are" : " is"} waiting for manager verification in Deposits & Payments.`
    );
  } else if (snap.mealOffCount > 0) {
    recommendations.push(
      `${snap.mealOffCount} member currently has meals turned OFF — adjust daily bazar quantities accordingly to avoid food waste.`
    );
  }

  return { headline, recommendations };
}

// ---------- GET /api/messes/:messId/ai/insights ----------

async function getInsights(req, res) {
  const month = checkMonth(req.query.month);
  const snap = await buildLiveSnapshot(req.mess, month, req.user);
  let aiText = buildDeterministicInsights(snap);
  let engine = "messmate-smart-engine";

  const client = await getGeminiClient();
  if (client) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction:
          "You are MessMate AI, a concise financial & meal analyst for a Bangladeshi university/bachelor shared mess. " +
          "Return strict JSON with keys: headline (1 sentence) and recommendations (array of 4 short actionable strings using ৳ Taka figures from the data).",
        input: JSON.stringify({
          mess: snap.messName,
          month,
          mealRate: snap.summary.mealRate,
          totalDeposits: snap.summary.totalDeposits,
          totalBazar: snap.summary.totalBazar,
          messBalance: snap.summary.messBalance,
          forecast: snap.forecast,
          categories: snap.categories,
          dues: snap.dues.map((d) => ({ name: d.name, due: Math.round(Math.abs(d.balance)) })),
          pendingPayments: snap.pendingPayments.length,
        }),
      });
      const raw = (interaction.output_text || "").replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw);
      if (parsed.headline && Array.isArray(parsed.recommendations)) {
        aiText = { headline: parsed.headline, recommendations: parsed.recommendations.slice(0, 4) };
        engine = GEMINI_MODEL;
      }
    } catch {
      // Keep deterministic live-data analysis on any API/quota error
    }
  }

  res.json({
    engine,
    month,
    headline: aiText.headline,
    recommendations: aiText.recommendations,
    forecast: snap.forecast,
    categories: snap.categories,
    duesCount: snap.dues.length,
    pendingPaymentsCount: snap.pendingPayments.length,
    suggestedPoll: snap.suggestedPoll,
  });
}

// ---------- POST /api/messes/:messId/ai/chat ----------

function answerFallbackChat(promptText, snap, user) {
  const q = promptText.toLowerCase();
  const { summary, dues, forecast, categories, myRow, pendingPayments } = snap;

  if (/(due|baki|negative|owe|unpaid|kar koto)/.test(q)) {
    if (dues.length === 0) {
      return `Good news! Nobody in **${snap.messName}** has a negative due balance for ${snap.month}. Current mess cash balance is ${money(summary.messBalance)}.`;
    }
    const lines = dues.map((d) => `- **${d.name}**: ${money(Math.abs(d.balance))} due (Meals: ${d.units}, Paid: ${money(d.deposits)})`);
    return `Here are the members with outstanding dues in **${snap.month}**:\n${lines.join("\n")}\n\nTotal collectible due: **${money(dues.reduce((s, d) => s + Math.abs(d.balance), 0))}**.`;
  }

  if (/(my |amar |personal|mine|nijer)/.test(q)) {
    if (!myRow) return `You have no recorded meals or deposits in ${snap.month} yet.`;
    const status = (myRow.balance || 0) < 0 ? `You currently owe **${money(Math.abs(myRow.balance))}**` : `You have a credit balance of **${money(myRow.balance)}**`;
    return `**${user.name}'s ${snap.month} Summary:**\n- Meal Units: **${myRow.units}** (Breakfast: ${myRow.meals.breakfast}, Lunch: ${myRow.meals.lunch}, Dinner: ${myRow.meals.dinner}, Guest: ${myRow.meals.guest})\n- Total Deposits: **${money(myRow.deposits)}**\n- Estimated Cost (@ ${money(summary.mealRate)}/meal): **${money(myRow.cost)}**\n- Status: ${status}.`;
  }

  if (/(menu|plan|routine|diet|meal plan|ranna|khabar)/.test(q)) {
    const target = Math.round(summary.mealRate || 45);
    return `**7-Day Budget-Balanced Mess Menu (Target ~৳${target}/meal):**\n- **Sat:** Egg Bhuna + Dal (Lunch) · Broiler Chicken Curry (Dinner)\n- **Sun:** Rui Fish Jhol + Bharta (Lunch) · Mixed Veg + Egg Omelette (Dinner)\n- **Mon:** Chicken Alu Jhol (Lunch) · Masoor Dal + Aloo Chokha + Egg (Dinner)\n- **Tue:** Tilapia / Pangash Fry + Sabji (Lunch) · Chola Dal + Chicken Liver/Gizzard (Dinner)\n- **Wed:** Rui Fish Dopiaza (Lunch) · Egg Khichuri + Salad (Dinner)\n- **Thu:** Vegetable + Small Fish (Lunch) · Special Morog Polao or Beef Tehari (Dinner)\n- **Fri:** Special Weekend Poll Winner (Lunch) · Light Dal + Omelette (Dinner)`;
  }

  if (/(forecast|predict|month-end|end of month|estimate|budget|meal rate)/.test(q)) {
    return `**${snap.month} Forecast (${forecast.elapsedDays}/${forecast.totalDays} days elapsed):**\n- Current Meal Rate: **${money(summary.mealRate)}** (${summary.totalUnits} units, ${money(summary.totalBazar)} spent)\n- Average Daily Bazar: **${money(forecast.avgDailyBazar)}/day**\n- Projected Month-End Bazar: **${money(forecast.projectedBazar)}**\n- Projected Month-End Units: **${forecast.projectedUnits}**\n- Projected Cash Buffer vs Deposits: **${money(forecast.projectedCashGap)}**`;
  }

  const topCat = categories[0] ? `${categories[0].category} (${categories[0].percent}%)` : "N/A";
  return `**${snap.messName} (${snap.month}) Live Snapshot:**\n- **Meal Rate:** ${money(summary.mealRate)} across ${summary.totalUnits} meal units\n- **Total Deposits:** ${money(summary.totalDeposits)} | **Total Bazar:** ${money(summary.totalBazar)} | **Mess Balance:** ${money(summary.messBalance)}\n- **Top Bazar Category:** ${topCat}\n- **Members with Due:** ${dues.length} | **Pending Payment Approvals:** ${pendingPayments.length}\n\nAsk me about *"Who has dues?"*, *"My personal balance"*, *"Month-end budget forecast"*, or *"7-day budget meal menu"*!`;
}

async function chatWithAi(req, res) {
  const month = checkMonth(req.body.month);
  const promptText = text(req.body.prompt);
  if (!promptText) throw httpError(400, "Enter a question for the AI assistant.");
  if (promptText.length > 600) throw httpError(400, "Question must be under 600 characters.");

  const snap = await buildLiveSnapshot(req.mess, month, req.user);
  const client = await getGeminiClient();

  if (client) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction:
          `You are MessMate AI Assistant helping "${req.user.name}" in "${snap.messName}". ` +
          "Answer concisely in clear markdown bullet points (understanding both English and Banglish) using the exact live MongoDB numbers below. Use ৳ for Taka.\n" +
          `Live Data (${month}): ` +
          JSON.stringify({
            mealRate: snap.summary.mealRate,
            totalBazar: snap.summary.totalBazar,
            totalDeposits: snap.summary.totalDeposits,
            messBalance: snap.summary.messBalance,
            totalUnits: snap.summary.totalUnits,
            forecast: snap.forecast,
            categories: snap.categories,
            currentUserRow: snap.myRow,
            members: snap.summary.members.map((m) => ({
              name: m.name,
              units: m.units,
              deposits: m.deposits,
              cost: m.cost !== null ? Math.round(m.cost * 100) / 100 : null,
              balance: m.balance !== null ? Math.round(m.balance * 100) / 100 : null,
            })),
            pendingPayments: snap.pendingPayments.length,
          }),
        input: promptText,
      });
      if (interaction.output_text) {
        return res.json({ engine: GEMINI_MODEL, reply: interaction.output_text.trim() });
      }
    } catch {
      // Fall back to deterministic live-data engine
    }
  }

  res.json({
    engine: "messmate-smart-engine",
    reply: answerFallbackChat(promptText, snap, req.user),
  });
}

// ---------- POST /api/messes/:messId/ai/parse-bazar ----------

function deterministicParseBazar(rawText) {
  // Splits comma / newline / semicolon segments like "2kg chicken 440, 5kg rice 380, onion & spices 180"
  const parts = rawText
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const items = [];
  let total = 0;

  parts.forEach((part) => {
    // Match trailing price (e.g. "2kg chicken 440", "rice - 380 tk", "eggs = ৳150")
    const match = part.match(/^(.*?)(?:[-:=]\s*)?(?:৳|tk\.?|bdt\s*)?(\d+(?:\.\d{1,2})?)\s*(?:tk\.?|bdt|৳)?$/i);
    if (match) {
      const name = match[1].trim().replace(/[-:=]+$/, "").trim() || "Item";
      const price = Number(match[2]);
      if (price > 0) {
        total += price;
        items.push({ name, price });
      }
    } else {
      items.push({ name: part, price: null });
    }
  });

  if (total === 0) {
    // Try extracting any standalone numbers preceded by tk/৳ or > 20
    const nums = [...rawText.matchAll(/(?:৳|tk\s*)?(\d{2,6}(?:\.\d{1,2})?)/gi)].map((m) => Number(m[1]));
    total = nums.reduce((s, n) => s + n, 0);
  }

  const description = items
    .map((it) => (it.price ? `${it.name} (৳${it.price})` : it.name))
    .join(", ")
    .slice(0, 180);

  return {
    amount: total > 0 ? Math.round(total * 100) / 100 : "",
    description: description || rawText.slice(0, 180),
    note: items.length > 0 ? `AI parsed ${items.length} bazar item${items.length === 1 ? "" : "s"}` : "AI parsed note",
  };
}

async function parseBazarText(req, res) {
  const rawText = text(req.body.rawText);
  if (!rawText || rawText.length < 3) {
    throw httpError(400, "Paste or type bazar items with prices first (e.g. '2kg chicken 440, 5kg rice 380').");
  }

  const client = await getGeminiClient();
  if (client) {
    try {
      const interaction = await client.interactions.create({
        model: GEMINI_MODEL,
        store: false,
        system_instruction:
          "Extract grocery/bazar items and total cost in BDT from messy text (English or Banglish). " +
          'Return strict JSON: {"amount": number, "description": "clean summary of items", "note": "short category note"}.',
        input: rawText,
      });
      const cleaned = (interaction.output_text || "").replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (parsed && (parsed.amount || parsed.description)) {
        return res.json({
          engine: GEMINI_MODEL,
          amount: Number(parsed.amount) > 0 ? Math.round(Number(parsed.amount) * 100) / 100 : "",
          description: text(parsed.description),
          note: text(parsed.note) || "Parsed by Gemini AI",
        });
      }
    } catch {
      // Fall back to deterministic parser
    }
  }

  res.json({
    engine: "messmate-smart-engine",
    ...deterministicParseBazar(rawText),
  });
}

module.exports = { getInsights, chatWithAi, parseBazarText };
