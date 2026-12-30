/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/DepositHistoryTable.jsx
 * WHAT THIS FILE DOES: Table of verified deposits with member filter, per-deposit Receipt PDF & Print buttons, and Manager Edit/Delete.
 * CONNECTED TO: DepositsAndPaymentsPage.jsx and pdfReportGenerator.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Table headers or empty-state text.
 * ============================================================================ */

// pages/Deposits/DepositTable.jsx
// Deposit history with per-deposit Receipt PDF download & print.

import { useState } from "react";
import { FiDownload, FiPrinter, FiTrash2 } from "react-icons/fi";
import useMess from "../../context-and-hooks/useMess";
import { formatDate, formatMoney, formatMonth } from "../../helpers/moneyAndDateFormat";
import { exportPaymentReceiptPdf } from "../../helpers/pdfReportGenerator";

const DepositTable = ({ deposits, month, onEdit, onDelete }) => {
  const { mess, isManager } = useMess();
  const [memberId, setMemberId] = useState("");

  // Filter options: everyone with a deposit in this month
  const people = Object.fromEntries(deposits.map((item) => [item.userId, item.name]));
  const selectedId = people[memberId] ? memberId : "";
  const shown = deposits.filter((item) => !selectedId || item.userId === selectedId);
  const total = shown.reduce((sum, item) => sum + item.amount, 0);

  return (
    <section className="panel">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2>{isManager ? "Deposit history" : "My deposits"}</h2>
        {isManager && (
          <select className="control !w-auto" aria-label="Member" value={selectedId} onChange={(event) => setMemberId(event.target.value)}>
            <option value="">All members</option>
            {Object.entries(people).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        )}
      </div>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Date</th><th>Member</th><th>Method</th><th>Reference</th><th className="num">Amount</th><th>Receipt & Action</th></tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan="6" className="empty">No deposits in {formatMonth(month)}.</td></tr>}
            {shown.map((item) => (
              <tr key={item.id}>
                <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                <td>{item.name}</td>
                <td>{item.method}</td>
                <td className="font-mono text-xs">{item.reference || "-"}</td>
                <td className="num">{formatMoney(item.amount)}</td>
                <td>
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      className="btn btn-line btn-sm !px-2"
                      title="Download Receipt PDF"
                      aria-label="Download Receipt PDF"
                      onClick={() => exportPaymentReceiptPdf({ mess, item, mode: "download" })}
                    >
                      <FiDownload size={14} /> PDF
                    </button>
                    <button
                      type="button"
                      className="btn btn-line btn-sm !px-2"
                      title="Print Receipt"
                      aria-label="Print Receipt"
                      onClick={() => exportPaymentReceiptPdf({ mess, item, mode: "print" })}
                    >
                      <FiPrinter size={14} />
                    </button>
                    {isManager && (
                      <>
                        <button className="btn btn-line btn-sm" onClick={() => onEdit(item)}>Edit</button>
                        <button className="icon-btn" onClick={() => onDelete(item)} title="Delete" aria-label="Delete deposit"><FiTrash2 size={16} /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr><td colSpan="4">Total</td><td className="num">{formatMoney(total)}</td><td /></tr></tfoot>
        </table>
      </div>
    </section>
  );
};

export default DepositTable;
