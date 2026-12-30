/* ============================================================================
 * FILE: frontend-website/src/pages/09-deposits-and-payments/DepositsAndPaymentsPage.jsx
 * WHAT THIS FILE DOES: Main Deposits & Payments page (/deposits): brings together Online Payment Checkout, Manual TrxID Submission, Payment Verification Table, Deposit History, Adjustments, All Balances, and Statement PDF/Print.
 * CONNECTED TO: All other files in 09-deposits-and-payments/, paymentApi.js, depositApi.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Page title, stat cards, or button labels.
 * ============================================================================ */

// pages/Deposits/Deposits.jsx
// Online payment gateway checkout, manual TrxID payment CRUD, deposits, balance adjustments & PDF statements.

import { useState } from "react";
import { FiCreditCard, FiDownload, FiPrinter, FiSend } from "react-icons/fi";
import { deleteAdjustment, deleteDeposit, getAdjustments, getDeposits } from "../../api-connections/depositApi";
import { getSummary } from "../../api-connections/messApi";
import { deletePayment, getPayments } from "../../api-connections/paymentApi";
import Loading from "../../shared-components/LoadingSpinner";
import MonthSelect from "../../shared-components/MonthPickerDropdown";
import PageHead from "../../shared-components/PageTitleHeader";
import StatCard, { StatRow } from "../../shared-components/SummaryStatCard";
import useAuth from "../../context-and-hooks/useAuth";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../helpers/popupAlerts";
import { balanceClass, currentMonth, formatMoney, formatMonth } from "../../helpers/moneyAndDateFormat";
import { exportMonthlyStatementPdf } from "../../helpers/pdfReportGenerator";
import AdjustmentModal from "./BalanceAdjustmentPopup";
import { AdjustmentList, AllBalances, Statement } from "./BalanceSummaryCards";
import DepositModal from "./AddEditDepositPopup";
import DepositTable from "./DepositHistoryTable";
import ManualPaymentModal from "./ManualTrxIdPaymentPopup";
import PaymentCheckoutModal from "./OnlinePaymentCheckoutPopup";
import PaymentTable from "./PaymentTransactionsTable";

const Deposits = () => {
  const { user } = useAuth();
  const { mess, messId, isManager } = useMess();
  const [month, setMonth] = useState(currentMonth());
  const [deposit, setDeposit] = useState(null);
  const [adjustment, setAdjustment] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [manualPayment, setManualPayment] = useState(null); // {} = new, record = edit, null = closed

  const { data, error, reload } = useFetch(
    () =>
      Promise.all([
        getSummary(messId, month),
        getDeposits(messId, month),
        getAdjustments(messId, month),
        getPayments(messId, month),
      ]),
    [messId, month]
  );
  if (!data) return <Loading error={error} />;

  const [summary, deposits, adjustments, payments] = data;
  const { members, mealRate, totalDeposits, depositCount, depositorCount } = summary;
  const myRow = members.find((row) => row.userId === user.id);
  const myBalance = myRow ? myRow.balance : 0;
  const suggestedDue = myBalance !== null && myBalance < -1 ? Math.abs(myBalance) : "";
  const dues = members.filter((row) => balanceClass(row.balance) === "due");
  const totalDue = dues.reduce((sum, row) => sum - row.balance, 0);

  const handleDelete = async (question, deleteRecord, id) => {
    if (!(await confirmAction(question, "Delete"))) return;
    try {
      const result = await deleteRecord(messId, id);
      showSuccess(result.message);
    } catch (err) {
      showError(err.message);
    }
    reload();
  };

  return (
    <>
      <PageHead title="Deposits & Payments" subtitle="Pay online via bKash/Nagad/Card, submit TrxID claims, or export PDF statements.">
        <MonthSelect value={month} onChange={setMonth} />
        <button
          type="button"
          className="btn btn-line"
          onClick={() => exportMonthlyStatementPdf({ mess, month, summary, mode: "download" })}
        >
          <FiDownload size={15} /> Statement PDF
        </button>
        <button
          type="button"
          className="btn btn-line"
          onClick={() => exportMonthlyStatementPdf({ mess, month, summary, mode: "print" })}
        >
          <FiPrinter size={15} /> Print
        </button>
        <button type="button" className="btn btn-mint" onClick={() => setManualPayment({})}>
          <FiSend size={15} /> Submit TrxID
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setCheckoutOpen(true)}>
          <FiCreditCard size={15} /> Pay Online
        </button>
        {isManager && (
          <>
            <button className="btn btn-line" onClick={() => setAdjustment({})}>+ Adjust balance</button>
            <button className="btn btn-line" onClick={() => setDeposit({})}>+ Add deposit</button>
          </>
        )}
      </PageHead>

      <StatRow>
        <StatCard label="Total deposits" value={formatMoney(totalDeposits)} note={formatMonth(month)} />
        <StatCard label="Deposits recorded" value={depositCount} note={`from ${depositorCount} member${depositorCount === 1 ? "" : "s"}`} />
        <StatCard label="My balance" value={formatMoney(myBalance)} className={balanceClass(myBalance)} />
        <StatCard label="Members with a due" value={dues.length} className={dues.length ? "due" : ""} note={`${formatMoney(totalDue)} due in total`} />
      </StatRow>

      <PaymentTable
        payments={payments}
        month={month}
        onEdit={setManualPayment}
        onDelete={(item) =>
          handleDelete(
            item.status === "Verified"
              ? `Delete verified payment ${item.trxId} (${formatMoney(item.amount)}) and its linked deposit?`
              : `Delete payment submission ${item.trxId}?`,
            deletePayment,
            item.id
          )
        }
        onReviewed={reload}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[2fr_1fr]">
        <DepositTable
          deposits={deposits}
          month={month}
          onEdit={setDeposit}
          onDelete={(item) => handleDelete(`Delete this deposit of ${formatMoney(item.amount)}?`, deleteDeposit, item.id)}
        />
        <div className="grid min-w-0 gap-4">
          <Statement members={members} mealRate={mealRate} />
          <AdjustmentList
            adjustments={adjustments}
            onEdit={setAdjustment}
            onDelete={(item) => handleDelete("Delete this adjustment?", deleteAdjustment, item.id)}
          />
          <AllBalances members={members} />
        </div>
      </div>

      {checkoutOpen && (
        <PaymentCheckoutModal
          defaultAmount={suggestedDue}
          onClose={() => setCheckoutOpen(false)}
          onSaved={reload}
        />
      )}
      {manualPayment && (
        <ManualPaymentModal
          item={manualPayment}
          onClose={() => setManualPayment(null)}
          onSaved={reload}
        />
      )}
      {deposit && <DepositModal item={deposit} people={members} onClose={() => setDeposit(null)} onSaved={reload} />}
      {adjustment && <AdjustmentModal item={adjustment} people={members} onClose={() => setAdjustment(null)} onSaved={reload} />}
    </>
  );
};

export default Deposits;
