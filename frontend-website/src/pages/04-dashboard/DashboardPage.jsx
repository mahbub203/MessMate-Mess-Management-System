/* ============================================================================
 * FILE: frontend-website/src/pages/04-dashboard/DashboardPage.jsx
 * WHAT THIS FILE DOES: Main Dashboard (/dashboard): displays Mess Summary, My Summary, Monthly PDF & Print buttons, AI Insights shortcut, Pay Due shortcut, Active Poll, Pending Join Requests, Bazar Dates, and Recent Meal Costs.
 * CONNECTED TO: helpers/pdfReportGenerator.js, ActivePollCard.jsx, and messApi.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Dashboard greeting, summary table labels, or quick-action buttons.
 * ============================================================================ */

// pages/Dashboard/Dashboard.jsx
// Overview of one month: the whole mess, my own numbers, the active poll, join requests and meal costs.

import { useState } from "react";
import { FiCpu, FiCreditCard, FiDownload, FiPrinter } from "react-icons/fi";
import { Link } from "react-router-dom";
import { getBazar } from "../../api-connections/mealCostBazarApi";
import { getSchedule } from "../../api-connections/bazarScheduleApi";
import { getSummary } from "../../api-connections/messApi";
import JoinRequests from "../../shared-components/PendingJoinRequestsCard";
import Badge from "../../shared-components/StatusBadge";
import Loading from "../../shared-components/LoadingSpinner";
import MonthSelect from "../../shared-components/MonthPickerDropdown";
import PageHead from "../../shared-components/PageTitleHeader";
import StatCard from "../../shared-components/SummaryStatCard";
import useAuth from "../../context-and-hooks/useAuth";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";
import { balanceClass, currentMonth, formatDate, formatDay, formatMoney, formatMonth, today } from "../../helpers/moneyAndDateFormat";
import { exportMonthlyStatementPdf } from "../../helpers/pdfReportGenerator";
import ActivePoll from "./ActivePollCard";

const Dashboard = () => {
  const { user } = useAuth();
  const { mess, messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const { data, error } = useFetch(
    () => Promise.all([getSummary(messId, month), getBazar(messId, { month }), getSchedule(messId)]),
    [messId, month]
  );
  if (!data) return <Loading error={error} />;

  const [summary, bazar, schedule] = data;
  const mine = summary.members.find((row) => row.userId === user.id);
  const myDays = schedule.filter((item) => item.memberId === user.id); // from the Bazar Schedule
  const myDaysOfMonth = myDays.filter((item) => item.date.startsWith(month));

  const messRows = [
    ["Mess Balance", formatMoney(summary.messBalance)],
    ["Total Deposit", formatMoney(summary.totalDeposits)],
    ["Total Meals", summary.totalUnits],
    ["Total Meal Cost", formatMoney(summary.totalBazar)],
    ["Meal Rate", formatMoney(summary.mealRate)],
  ];

  return (
    <>
      <PageHead title={`Welcome back, ${user.name.split(" ")[0]}`} subtitle={`${mess.name} · ${formatDay(today())}`}>
        <MonthSelect value={month} onChange={setMonth} extraMonths={myDays.map((item) => item.date.slice(0, 7))} />
        <button
          type="button"
          className="btn btn-line"
          onClick={() => exportMonthlyStatementPdf({ mess, month, summary, bazar, mode: "download" })}
        >
          <FiDownload size={15} /> Monthly PDF
        </button>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => exportMonthlyStatementPdf({ mess, month, summary, bazar, mode: "print" })}
        >
          <FiPrinter size={15} /> Print Report
        </button>
        <Link to="../ai-assistant" relative="path" className="btn btn-mint">
          <FiCpu size={15} /> AI Insights
        </Link>
        {mine?.balance < 0 && (
          <Link to="../deposits" relative="path" className="btn btn-primary">
            <FiCreditCard size={15} /> Pay Due
          </Link>
        )}
      </PageHead>

      {/* ---------- Mess Summary and My Summary ---------- */}
      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <section className="panel">
          <h2 className="mb-3">Mess Summary ({formatMonth(month)})</h2>
          <table className="data-table">
            <tbody>
              {messRows.map(([label, value]) => <tr key={label}><td>{label}</td><td className="num">{value}</td></tr>)}
            </tbody>
          </table>
          <Link to="../meal-cost" relative="path" className="mt-2 inline-block text-[13px] text-dark underline">Go to Meal Cost</Link>
        </section>
        <section>
          <h2 className="mb-2.5 text-[17px]">My Summary</h2>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="My Meals" value={mine.units} />
            <StatCard label="My Deposit" value={formatMoney(mine.deposits)} />
            <StatCard label="My Cost" value={formatMoney(mine.cost)} />
            <StatCard label="My Balance" value={formatMoney(mine.balance)} className={balanceClass(mine.balance)} />
          </div>
        </section>
      </div>

      {/* ---------- Poll and join requests (the poll is full width for members) ---------- */}
      <div className={`mb-4 grid gap-4 ${isManager ? "lg:grid-cols-2" : ""}`}>
        <ActivePoll />
        {isManager && <JoinRequests />}
      </div>

      {/* ---------- My Bazar Dates ---------- */}
      <section className="panel mb-4">
        <div className="mb-3 flex items-center justify-between">
          <h2>My Bazar Dates</h2>
          <Link to="../schedule" relative="path" className="text-dark underline">View schedule</Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Note</th><th>Status</th></tr></thead>
            <tbody>
              {myDaysOfMonth.length === 0 && <tr><td colSpan="3" className="empty">You have no bazar dates in {formatMonth(month)}.</td></tr>}
              {myDaysOfMonth.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{formatDay(item.date)}</td>
                  <td>{item.note || "-"}</td>
                  <td>
                    {item.done && <Badge color="green">Done</Badge>}
                    {!item.done && item.date < today() && <Badge color="red">Missed</Badge>}
                    {!item.done && item.date >= today() && <Badge>Planned</Badge>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ---------- Recent Meal Costs ---------- */}
      <section className="panel">
        <div className="mb-3 flex items-center justify-between">
          <h2>Recent Meal Costs</h2>
          <Link to="../meal-cost" relative="path" className="text-dark underline">View all</Link>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Purchaser</th><th>Description</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {bazar.length === 0 && <tr><td colSpan="4" className="empty">No meal costs in {formatMonth(month)}.</td></tr>}
              {bazar.slice(0, 5).map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                  <td>{item.purchaserName}</td>
                  <td>{item.description || "-"}</td>
                  <td className="num">{formatMoney(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
};

export default Dashboard;
