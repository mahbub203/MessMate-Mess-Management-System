/* ============================================================================
 * FILE: frontend-website/src/pages/11-ai-assistant/AiAssistantPage.jsx
 * WHAT THIS FILE DOES: AI Mess Assistant page (/ai-assistant): displays month-end budget & meal-rate forecast, AI financial audit recommendations, bazar category bars, 1-click AI Weekend Poll publisher, and English/Banglish AI Chat.
 * CONNECTED TO: api-connections/aiAssistantApi.js and backend aiAssistantController.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - QUICK_PROMPTS array (1-click question buttons above the chat box)
 *   - Welcome AI greeting message
 *   - Card titles and section headings
 * ============================================================================ */

// pages/AiAssistant/AiAssistant.jsx
// AI Mess Assistant: live month-end budget & meal-rate forecasting, expense breakdown,
// 1-click AI Weekend Poll creator, and English/Banglish Q&A grounded in MongoDB records.

import { useState } from "react";
import { FiCheckSquare, FiCpu, FiSend, FiTrendingUp } from "react-icons/fi";
import { askMessAi, getAiInsights } from "../../api-connections/aiAssistantApi";
import { createPoll } from "../../api-connections/weekendPollApi";
import Badge from "../../shared-components/StatusBadge";
import Loading from "../../shared-components/LoadingSpinner";
import MonthSelect from "../../shared-components/MonthPickerDropdown";
import PageHead from "../../shared-components/PageTitleHeader";
import StatCard, { StatRow } from "../../shared-components/SummaryStatCard";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";
import { showError, showSuccess } from "../../helpers/popupAlerts";
import { balanceClass, currentMonth, formatMoney, formatMonth } from "../../helpers/moneyAndDateFormat";

const QUICK_PROMPTS = [
  "Who has negative balance / due this month?",
  "Summarize my personal meal cost and balance",
  "Predict month-end meal rate & budget",
  "Suggest a 7-day budget mess meal plan",
];

function renderFormattedReply(text) {
  return text.split("\n").map((line, idx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g).map((seg, i) =>
      seg.startsWith("**") && seg.endsWith("**") ? <strong key={i}>{seg.slice(2, -2)}</strong> : seg
    );
    return (
      <p key={idx} className={line.trim() === "" ? "h-2" : "mb-1 leading-relaxed"}>
        {parts}
      </p>
    );
  });
}

const AiAssistant = () => {
  const { mess, messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const [prompt, setPrompt] = useState("");
  const [asking, setAsking] = useState(false);
  const [creatingPoll, setCreatingPoll] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hi! I am your **MessMate AI Assistant**. Ask me anything in English or Banglish about meal rates, member dues, personal balances, month-end budget forecasts, or weekly meal menus.",
    },
  ]);

  const { data, error, reload } = useFetch(() => getAiInsights(messId, month), [messId, month]);
  if (!data) return <Loading error={error} />;

  const { engine, headline, recommendations, forecast, categories, suggestedPoll } = data;

  const sendQuestion = async (questionText) => {
    const clean = (questionText ?? prompt).trim();
    if (!clean || asking) return;
    setMessages((prev) => [...prev, { role: "user", text: clean }]);
    setPrompt("");
    setAsking(true);
    try {
      const res = await askMessAi(messId, { month, prompt: clean });
      setMessages((prev) => [...prev, { role: "ai", text: res.reply }]);
    } catch (err) {
      showError(err.message);
    } finally {
      setAsking(false);
    }
  };

  const handleCreateSuggestedPoll = async () => {
    setCreatingPoll(true);
    try {
      const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      const res = await createPoll(messId, {
        title: suggestedPoll.title,
        options: suggestedPoll.options,
        deadline,
        publish: true,
      });
      showSuccess(`${res.message} Members have been notified.`);
      reload();
    } catch (err) {
      showError(err.message);
    } finally {
      setCreatingPoll(false);
    }
  };

  return (
    <>
      <PageHead
        title="AI Mess Assistant & Smart Insights"
        subtitle={`Live financial forecasting, bazar analytics & conversational assistant for ${mess.name}`}
      >
        <Badge color="green">{engine === "gemini-3.8-flash" ? "Gemini 3.8 Flash" : "Smart Live Analytics"}</Badge>
        <MonthSelect value={month} onChange={setMonth} />
      </PageHead>

      <StatRow>
        <StatCard
          label="Avg Daily Bazar"
          value={formatMoney(forecast.avgDailyBazar)}
          note={`${forecast.elapsedDays} of ${forecast.totalDays} days`}
        />
        <StatCard
          label="Projected Month Bazar"
          value={formatMoney(forecast.projectedBazar)}
          note={formatMonth(month)}
        />
        <StatCard
          label="Projected Meal Rate"
          value={formatMoney(forecast.projectedMealRate)}
          note={`~${forecast.projectedUnits} projected units`}
        />
        <StatCard
          label="Projected Cash Buffer"
          value={formatMoney(forecast.projectedCashGap)}
          className={balanceClass(forecast.projectedCashGap)}
          note={forecast.projectedCashGap < 0 ? "Deposit top-up needed" : "Deposits cover forecast"}
        />
      </StatRow>

      <div className="mb-4 grid items-start gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        {/* ---------- Executive AI Summary & Recommendations ---------- */}
        <section className="panel">
          <div className="mb-2 flex items-center gap-2">
            <FiTrendingUp className="text-primary" size={18} />
            <h2>AI Financial & Operational Audit ({formatMonth(month)})</h2>
          </div>
          <p className="mb-3 rounded-md border border-primary/20 bg-mint/50 px-3 py-2.5 text-sm font-medium text-dark">
            {headline}
          </p>
          <ul className="space-y-2 text-sm">
            {recommendations.map((rec, index) => (
              <li key={index} className="flex items-start gap-2 rounded-md border border-line bg-[#fafaf8] px-3 py-2">
                <span className="mt-0.5 inline-grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-xs font-semibold text-white">
                  {index + 1}
                </span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- Expense Category Breakdown + AI Weekend Poll Suggestion ---------- */}
        <div className="grid gap-4">
          <section className="panel">
            <h2 className="mb-3">AI Bazar Category Breakdown</h2>
            {categories.length === 0 ? (
              <p className="text-muted">No bazar descriptions recorded in {formatMonth(month)} yet.</p>
            ) : (
              <div className="space-y-2.5">
                {categories.map((cat) => (
                  <div key={cat.category}>
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span>{cat.category}</span>
                      <span>{formatMoney(cat.amount)} ({cat.percent}%)</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-sand">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, cat.percent)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2>AI Weekend Menu Recommendation</h2>
              <Badge color="green">Budget-Fit</Badge>
            </div>
            <p className="mb-2 text-xs text-muted">{suggestedPoll.rationale}</p>
            <div className="mb-3 flex flex-wrap gap-1.5">
              {suggestedPoll.options.map((opt) => (
                <span key={opt} className="rounded-md border border-line bg-[#fafaf8] px-2.5 py-1 text-xs font-medium">
                  {opt}
                </span>
              ))}
            </div>
            {isManager && (
              <button
                type="button"
                className="btn btn-mint btn-sm w-full"
                disabled={creatingPoll}
                onClick={handleCreateSuggestedPoll}
              >
                <FiCheckSquare size={14} />
                {creatingPoll ? "Publishing Poll..." : "Publish as Live Weekend Poll"}
              </button>
            )}
          </section>
        </div>
      </div>

      {/* ---------- Conversational AI Chat ---------- */}
      <section className="panel">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <FiCpu className="text-primary" size={18} />
            <h2>Ask MessMate AI (English or Banglish)</h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={asking}
                onClick={() => sendQuestion(q)}
                className="rounded-full border border-line bg-[#fafaf8] px-2.5 py-1 text-xs font-medium text-dark transition-colors hover:border-primary hover:bg-mint"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3 max-h-80 space-y-2.5 overflow-y-auto rounded-lg border border-line bg-[#fafaf8] p-3">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm ${
                msg.role === "user"
                  ? "ml-auto bg-primary text-white"
                  : "border border-line bg-white text-base-content"
              }`}
            >
              {renderFormattedReply(msg.text)}
            </div>
          ))}
          {asking && (
            <div className="w-fit rounded-lg border border-line bg-white px-3.5 py-2 text-xs text-muted">
              Analyzing live MongoDB mess records...
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            className="control flex-1"
            placeholder="e.g. Kar koto due ache? / Predict month-end budget / Suggest a 7-day meal menu..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={asking || !prompt.trim()}>
            <FiSend size={15} /> Ask AI
          </button>
        </form>
      </section>
    </>
  );
};

export default AiAssistant;
