/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/PaymentTransactionsTable.jsx
 * WHAT THIS FILE DOES: Shows all online and manual payment transactions with status filter, per-row Receipt PDF & Print buttons, Manager Approve/Reject actions, and Edit/Delete CRUD.
 * CONNECTED TO: DepositsAndPaymentsPage.jsx, paymentApi.js, pdfReportGenerator.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Table columns, badge colors, or confirmation dialog text.
 * ============================================================================ */

// pages/Deposits/PaymentTable.jsx
// Lists online gateway payments & manual TrxID submissions with receipt PDF/print, CRUD, and manager approval.

import { useState } from "react";
import { FiCheck, FiDownload, FiPrinter, FiTrash2, FiX } from "react-icons/fi";
import Swal from "sweetalert2";
import { reviewPayment } from "../../api-connections/paymentApi";
import Badge from "../../shared-components/StatusBadge";
import useAuth from "../../context-and-hooks/useAuth";
import useMess from "../../context-and-hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../helpers/popupAlerts";
import { formatDate, formatMoney, formatMonth } from "../../helpers/moneyAndDateFormat";
import { exportPaymentReceiptPdf } from "../../helpers/pdfReportGenerator";

const STATUS_BADGE = {
  Verified: "green",
  Pending: "amber",
  Rejected: "red",
};

const PaymentTable = ({ payments, month, onEdit, onDelete, onReviewed }) => {
  const { user } = useAuth();
  const { mess, messId, isManager } = useMess();
  const [statusFilter, setStatusFilter] = useState("");

  const shown = payments.filter((item) => !statusFilter || item.status === statusFilter);
  const pendingCount = payments.filter((item) => item.status === "Pending").length;

  const handleApprove = async (item) => {
    if (!(await confirmAction(`Approve ${item.name}'s ${item.method} payment of ${formatMoney(item.amount)} (${item.trxId})?`, "Approve"))) {
      return;
    }
    try {
      const res = await reviewPayment(messId, item.id, { action: "approve" });
      showSuccess(res.message);
      onReviewed();
    } catch (err) {
      showError(err.message);
    }
  };

  const handleReject = async (item) => {
    const { value: reason } = await Swal.fire({
      title: "Reject payment?",
      input: "text",
      inputLabel: `Reason for rejecting ${item.trxId}`,
      inputPlaceholder: "e.g. TrxID not found in statement",
      showCancelButton: true,
      confirmButtonText: "Reject",
      confirmButtonColor: "#bc4945",
      inputValidator: (val) => (!val || !val.trim() ? "Please enter a reason." : null),
    });
    if (!reason) return;
    try {
      const res = await reviewPayment(messId, item.id, { action: "reject", reviewNote: reason });
      showSuccess(res.message);
      onReviewed();
    } catch (err) {
      showError(err.message);
    }
  };

  return (
    <section className="panel mb-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2>Payment Transactions & Verification</h2>
          {pendingCount > 0 && <Badge color="amber">{pendingCount} Pending</Badge>}
        </div>
        <select
          className="control !w-auto"
          aria-label="Filter payment status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="Verified">Verified</option>
          <option value="Pending">Pending</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Member</th>
              <th>Gateway / Method</th>
              <th>Sender</th>
              <th>TrxID</th>
              <th>Status</th>
              <th className="num">Amount</th>
              <th>Receipt & Actions</th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 && (
              <tr>
                <td colSpan="8" className="empty">
                  No payment transactions found in {formatMonth(month)}.
                </td>
              </tr>
            )}
            {shown.map((item) => {
              const isOwner = String(item.userId) === String(user.id);
              const canEdit = item.status === "Pending" && (isOwner || isManager);
              const canDelete = isManager || (isOwner && item.status !== "Verified");

              return (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">{formatDate(item.date)}</td>
                  <td>{item.name}</td>
                  <td>
                    <span className="font-medium">{item.method}</span>
                    <span className="ml-1 text-xs text-muted">({item.mode === "gateway" ? "Online" : "Manual"})</span>
                  </td>
                  <td className="whitespace-nowrap text-xs">{item.senderAccount || "-"}</td>
                  <td className="font-mono text-xs">{item.trxId}</td>
                  <td>
                    <Badge color={STATUS_BADGE[item.status] || "grey"}>{item.status}</Badge>
                    {item.status === "Rejected" && item.reviewNote && (
                      <div className="mt-0.5 text-[11px] text-error">{item.reviewNote}</div>
                    )}
                  </td>
                  <td className="num font-medium">{formatMoney(item.amount)}</td>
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
                      {isManager && item.status === "Pending" && (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm !px-2"
                            title="Approve & Credit Deposit"
                            onClick={() => handleApprove(item)}
                          >
                            <FiCheck size={14} /> Approve
                          </button>
                          <button
                            type="button"
                            className="btn btn-error btn-sm !px-2"
                            title="Reject Payment"
                            onClick={() => handleReject(item)}
                          >
                            <FiX size={14} />
                          </button>
                        </>
                      )}
                      {canEdit && (
                        <button type="button" className="btn btn-line btn-sm" onClick={() => onEdit(item)}>
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className="icon-btn"
                          title="Delete transaction"
                          aria-label="Delete transaction"
                          onClick={() => onDelete(item)}
                        >
                          <FiTrash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default PaymentTable;
