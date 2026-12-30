/* ============================================================================
 * FILE: frontend-website/src/pages/05-members/MemberHistorySection.jsx
 * WHAT THIS FILE DOES: Shows one member's monthly daily meal log and deposits, plus 'Member Bill PDF' download and 'Print Bill' buttons.
 * CONNECTED TO: MembersPage.jsx and helpers/pdfReportGenerator.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Table headers or PDF button labels.
 * ============================================================================ */

// pages/Members/MemberHistory.jsx - meals, deposits, and printable/downloadable Member Bill PDF

import { useEffect, useRef, useState } from "react";
import { FiDownload, FiPrinter } from "react-icons/fi";
import { getMemberHistory } from "../../api-connections/memberApi";
import { getSummary } from "../../api-connections/messApi";
import MonthSelect from "../../shared-components/MonthPickerDropdown";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";
import { currentMonth, formatDate, formatMoney, formatMonth } from "../../helpers/moneyAndDateFormat";
import { exportMemberBillPdf } from "../../helpers/pdfReportGenerator";

const STATUS_TEXT = { full: "Full", half: "Half", none: "No meal" };

const MemberHistory = ({ member, onClose }) => {
  const { mess, messId } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const { data, error } = useFetch(
    () => Promise.all([getMemberHistory(messId, member.userId, month), getSummary(messId, month)]),
    [messId, member.userId, month]
  );
  const boxRef = useRef(null);
  useEffect(() => {
    boxRef.current.scrollIntoView();
  }, []);

  const history = data?.[0];
  const summary = data?.[1];
  const meals = history?.meals || [];
  const deposits = history?.deposits || [];
  const mealRate = summary?.mealRate ?? null;
  const totalUnits = meals.reduce((sum, day) => sum + day.total, 0);
  const totalDeposits = deposits.reduce((sum, item) => sum + item.amount, 0);
  const emptyText = (name) => error || (history ? `No ${name} in ${formatMonth(month)}.` : "Loading...");

  return (
    <section className="panel" ref={boxRef}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2>History: {member.name}</h2>
        <div className="flex flex-wrap items-center gap-1.5">
          {history && (
            <>
              <button
                type="button"
                className="btn btn-line btn-sm"
                onClick={() => exportMemberBillPdf({ mess, member, month, meals, deposits, mealRate, mode: "download" })}
              >
                <FiDownload size={14} /> Member Bill PDF
              </button>
              <button
                type="button"
                className="btn btn-line btn-sm"
                onClick={() => exportMemberBillPdf({ mess, member, month, meals, deposits, mealRate, mode: "print" })}
              >
                <FiPrinter size={14} /> Print Bill
              </button>
            </>
          )}
          <button className="btn btn-line btn-sm" onClick={onClose}>Close</button>
        </div>
      </div>
      <div className="mb-4 w-40"><MonthSelect value={month} onChange={setMonth} /></div>

      {/* ---------- Meals ---------- */}
      <h3 className="mb-2">Meal History (Total units: {totalUnits})</h3>
      <div className="table-wrap mb-5">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th><th className="num">Guest</th><th className="num">Units</th></tr></thead>
          <tbody>
            {meals.length === 0 && <tr><td colSpan="6" className="empty">{emptyText("meals")}</td></tr>}
            {meals.map((day) => (
              <tr key={day.date}>
                <td className="whitespace-nowrap">{formatDate(day.date)}</td>
                <td>{STATUS_TEXT[day.breakfast] || "-"}</td>
                <td>{STATUS_TEXT[day.lunch] || "-"}</td>
                <td>{STATUS_TEXT[day.dinner] || "-"}</td>
                <td className="num">{day.guest}</td>
                <td className="num">{day.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ---------- Deposits ---------- */}
      <h3 className="mb-2">Deposit History (Total: {formatMoney(totalDeposits)})</h3>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Date</th><th>Method</th><th>Reference</th><th className="num">Amount</th></tr></thead>
          <tbody>
            {deposits.length === 0 && <tr><td colSpan="4" className="empty">{emptyText("deposits")}</td></tr>}
            {deposits.map((item) => (
              <tr key={item.id}>
                <td className="whitespace-nowrap">{formatDate(dayOrDate(item))}</td>
                <td>{item.method}</td>
                <td>{item.reference || "-"}</td>
                <td className="num">{formatMoney(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

function dayOrDate(item) {
  return item.date;
}

export default MemberHistory;
