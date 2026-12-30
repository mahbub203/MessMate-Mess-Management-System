/* ============================================================================
 * FILE: frontend-website/src/helpers/pdfReportGenerator.js
 * WHAT THIS FILE DOES: Generates ALL 4 DOWNLOADABLE PDFs (via jsPDF + autoTable) AND PRINTABLE A4 SHEETS: (1) Monthly Statement PDF, (2) Payment/Deposit Receipt PDF, (3) Bazar Expense Ledger PDF, (4) Member Monthly Bill PDF.
 * CONNECTED TO: DashboardPage, DepositsAndPaymentsPage, MealCostPage, MemberHistorySection, PaymentTransactionsTable, DepositHistoryTable
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - PDF banner color (RGB [35, 89, 61] = Forest Green)
 *   - Report headings, table column names, and signature line text
 *   - Downloaded PDF filename prefix
 * ============================================================================ */

// utils/pdfReports.js
// Generates downloadable PDF files (via jsPDF + autoTable) and formatted A4 print sheets.

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, formatMoney, formatMonth } from "./moneyAndDateFormat";

// Built-in PDF Helvetica uses ASCII-safe "BDT " while HTML print views use "৳" with Hind Siliguri.
function pdfMoney(amount) {
  if (amount === null || amount === undefined) return "N/A";
  const rounded = Math.round(Number(amount) * 100) / 100;
  const formatted = Math.abs(rounded).toLocaleString("en-BD", {
    minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${rounded < 0 ? "-" : ""}BDT ${formatted}`;
}

function safeFileName(value) {
  return String(value || "MessMate")
    .replace(/[^A-Za-z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function drawPdfHeader(doc, { title, subtitle, mess }) {
  doc.setFillColor(35, 89, 61); // #23593d
  doc.rect(0, 0, 210, 32, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(`MessMate - ${mess?.name || "Mess Management"}`, 14, 13);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.text(mess?.address || "Shared Mess Financial & Meal Record", 14, 19.5);
  doc.text(`${title}  |  ${subtitle}`, 14, 26);

  doc.setTextColor(31, 38, 34);
}

function drawPdfSignatures(doc) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const y = Math.min((doc.lastAutoTable?.finalY || 180) + 26, pageHeight - 22);
  doc.setDrawColor(160, 165, 162);
  doc.line(14, y, 74, y);
  doc.line(136, y, 196, y);
  doc.setFontSize(9);
  doc.setTextColor(94, 101, 97);
  doc.text("Member / Depositor Signature", 14, y + 5);
  doc.text("Mess Manager Signature", 136, y + 5);
  doc.setFontSize(8);
  doc.text(`Generated on ${new Date().toLocaleString("en-GB")} via MessMate`, 14, pageHeight - 8);
}

function openPrintSheet(title, bodyHtml) {
  const win = window.open("", "_blank", "width=920,height=760");
  if (!win) {
    window.print();
    return;
  }
  const origin = window.location.origin;
  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    @font-face { font-family: "DM Sans"; font-weight: 400 700; src: url("${origin}/fonts/dm-sans-latin.woff2") format("woff2"); }
    @font-face { font-family: "Hind Siliguri"; font-weight: 400; src: url("${origin}/fonts/hind-siliguri-bengali-400.woff2") format("woff2"); }
    @font-face { font-family: "Hind Siliguri"; font-weight: 700; src: url("${origin}/fonts/hind-siliguri-bengali-700.woff2") format("woff2"); }
    * { box-sizing: border-box; }
    body { font-family: "DM Sans", "Hind Siliguri", system-ui, sans-serif; color: #1f2622; margin: 0; padding: 28px; font-size: 13px; }
    .banner { background: #23593d; color: #fff; padding: 18px 22px; border-radius: 8px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: flex-start; }
    .banner h1 { margin: 0 0 4px; font-size: 20px; }
    .banner p { margin: 2px 0; opacity: 0.92; font-size: 12.5px; }
    .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 18px; }
    .kpi { border: 1px solid #dcdbd6; border-radius: 6px; padding: 10px 12px; background: #fafaf8; }
    .kpi span { display: block; font-size: 11px; color: #5e6561; text-transform: uppercase; letter-spacing: 0.03em; }
    .kpi strong { display: block; font-size: 16px; margin-top: 3px; color: #123c27; }
    h2 { font-size: 14.5px; color: #123c27; margin: 16px 0 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th, td { border: 1px solid #dcdbd6; padding: 7px 9px; text-align: left; }
    th { background: #def1e2; color: #123c27; font-weight: 600; }
    .num { text-align: right; white-space: nowrap; }
    .due { color: #bc4945; font-weight: 700; }
    .credit { color: #23593d; font-weight: 700; }
    .voucher { border: 2px solid #23593d; border-radius: 10px; padding: 20px; max-width: 680px; margin: 0 auto; }
    .stamp { display: inline-block; border: 2px solid #23593d; color: #23593d; font-weight: 700; padding: 3px 10px; border-radius: 4px; font-size: 12px; text-transform: uppercase; }
    .sigs { display: flex; justify-content: space-between; margin-top: 44px; padding-top: 8px; }
    .sig-line { width: 210px; border-top: 1px solid #8c938f; padding-top: 5px; font-size: 12px; color: #5e6561; text-align: center; }
    .meta-foot { margin-top: 18px; font-size: 11px; color: #5e6561; text-align: center; }
    .no-print { margin-bottom: 14px; text-align: right; }
    .no-print button { background: #23593d; color: #fff; border: 0; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 600; }
    @media print { .no-print { display: none; } body { padding: 10px; } }
  </style>
</head>
<body>
  <div class="no-print"><button onclick="window.print()">Print / Save as PDF</button></div>
  ${bodyHtml}
  <script>window.onload = () => setTimeout(() => window.print(), 250);</script>
</body>
</html>`);
  win.document.close();
}

// ---------- 1. Full Monthly Mess Statement PDF ----------

export function exportMonthlyStatementPdf({ mess, month, summary, bazar = [], mode = "download" }) {
  const monthLabel = formatMonth(month);

  if (mode === "print") {
    const memberRows = summary.members
      .map(
        (m) => `<tr>
          <td>${m.name}${m.isMember ? "" : " (Former)"}</td>
          <td class="num">${m.units}</td>
          <td class="num">${formatMoney(m.deposits)}</td>
          <td class="num">${formatMoney(m.adjustments)}</td>
          <td class="num">${formatMoney(m.cost)}</td>
          <td class="num ${(m.balance || 0) < 0 ? "due" : "credit"}">${formatMoney(m.balance)}</td>
        </tr>`
      )
      .join("");
    const bazarRows = bazar
      .map(
        (b) => `<tr>
          <td>${formatDate(b.date)}</td>
          <td>${b.purchaserName}</td>
          <td>${b.description || "-"}</td>
          <td class="num">${formatMoney(b.amount)}</td>
        </tr>`
      )
      .join("");

    openPrintSheet(
      `${mess.name} - Statement ${monthLabel}`,
      `<div class="banner">
        <div>
          <h1>${mess.name} — Monthly Financial Statement</h1>
          <p>${mess.address || ""}</p>
        </div>
        <div style="text-align:right">
          <p><strong>Billing Month:</strong> ${monthLabel}</p>
          <p><strong>Printed:</strong> ${new Date().toLocaleDateString("en-GB")}</p>
        </div>
      </div>
      <div class="kpis">
        <div class="kpi"><span>Total Deposits</span><strong>${formatMoney(summary.totalDeposits)}</strong></div>
        <div class="kpi"><span>Total Meal Cost</span><strong>${formatMoney(summary.totalBazar)}</strong></div>
        <div class="kpi"><span>Total Meals</span><strong>${summary.totalUnits}</strong></div>
        <div class="kpi"><span>Meal Rate</span><strong>${formatMoney(summary.mealRate)}</strong></div>
      </div>
      <h2>Member Account Summary</h2>
      <table>
        <thead><tr><th>Member</th><th class="num">Meals</th><th class="num">Deposits</th><th class="num">Adjustments</th><th class="num">Cost</th><th class="num">Net Balance</th></tr></thead>
        <tbody>${memberRows}</tbody>
      </table>
      <h2>Meal Cost (Bazar) Ledger (${bazar.length} entries)</h2>
      <table>
        <thead><tr><th>Date</th><th>Purchaser</th><th>Description</th><th class="num">Amount</th></tr></thead>
        <tbody>${bazarRows || '<tr><td colspan="4">No bazar entries recorded.</td></tr>'}</tbody>
      </table>
      <div class="sigs"><div class="sig-line">Prepared By (Mess Manager)</div><div class="sig-line">Audited By (Member Representative)</div></div>
      <div class="meta-foot">Generated by MessMate Management System</div>`
    );
    return;
  }

  const doc = new jsPDF();
  drawPdfHeader(doc, {
    title: "Monthly Financial & Meal Statement",
    subtitle: `Month: ${monthLabel}`,
    mess,
  });

  autoTable(doc, {
    startY: 38,
    head: [["Mess Balance", "Total Deposits", "Total Meal Cost", "Total Meal Units", "Meal Rate"]],
    body: [[
      pdfMoney(summary.messBalance),
      pdfMoney(summary.totalDeposits),
      pdfMoney(summary.totalBazar),
      String(summary.totalUnits),
      pdfMoney(summary.mealRate),
    ]],
    headStyles: { fillColor: [222, 241, 226], textColor: [18, 60, 39], fontStyle: "bold" },
    styles: { fontSize: 9.5 },
  });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Member-wise Meal & Balance Breakdown", 14, doc.lastAutoTable.finalY + 10);

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 13,
    head: [["Member", "Meals", "Deposits", "Adjustments", "Meal Cost", "Net Balance", "Status"]],
    body: summary.members.map((m) => [
      `${m.name}${m.isMember ? "" : " (Left)"}`,
      String(m.units),
      pdfMoney(m.deposits),
      pdfMoney(m.adjustments),
      pdfMoney(m.cost),
      pdfMoney(m.balance),
      m.balance === null ? "-" : m.balance < -0.005 ? "DUE" : "SETTLED",
    ]),
    headStyles: { fillColor: [35, 89, 61], textColor: [255, 255, 255] },
    styles: { fontSize: 8.8 },
    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "right" },
    },
  });

  if (bazar.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Meal Cost (Bazar) Transactions", 14, doc.lastAutoTable.finalY + 10);

    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 13,
      head: [["Date", "Purchaser", "Description", "Amount"]],
      body: bazar.map((b) => [
        formatDate(b.date),
        b.purchaserName,
        b.description || "-",
        pdfMoney(b.amount),
      ]),
      headStyles: { fillColor: [222, 241, 226], textColor: [18, 60, 39] },
      styles: { fontSize: 8.5 },
      columnStyles: { 3: { halign: "right" } },
    });
  }

  drawPdfSignatures(doc);
  doc.save(`${safeFileName(mess.name)}_Statement_${month}.pdf`);
}

// ---------- 2. Payment / Deposit Receipt Voucher PDF ----------

export function exportPaymentReceiptPdf({ mess, item, mode = "download" }) {
  const trxId = item.trxId || item.reference || `DEP-${String(item.id).slice(-6).toUpperCase()}`;
  const status = item.status || "Verified";
  const sender = item.senderAccount || (item.method === "Cash" ? "Cash Hand-over" : "-");

  if (mode === "print") {
    openPrintSheet(
      `Receipt ${trxId}`,
      `<div class="voucher">
        <div class="banner" style="margin-bottom:14px">
          <div>
            <h1>MessMate Payment Receipt</h1>
            <p>${mess?.name || ""} · ${mess?.address || ""}</p>
          </div>
          <span class="stamp" style="background:#fff">${status}</span>
        </div>
        <table>
          <tbody>
            <tr><th>Receipt / Transaction ID</th><td><strong>${trxId}</strong></td></tr>
            <tr><th>Member Name</th><td>${item.name}</td></tr>
            <tr><th>Payment Date</th><td>${formatDate(item.date)}</td></tr>
            <tr><th>Payment Method</th><td>${item.method}${item.mode ? ` (${item.mode})` : ""}</td></tr>
            <tr><th>Sender Account / Wallet</th><td>${sender}</td></tr>
            <tr><th>Amount Paid</th><td><strong style="font-size:16px;color:#123c27">${formatMoney(item.amount)}</strong></td></tr>
            <tr><th>Note / Remarks</th><td>${item.note || item.reviewNote || "Mess deposit payment"}</td></tr>
          </tbody>
        </table>
        <div class="sigs"><div class="sig-line">Depositor Signature</div><div class="sig-line">Authorized Mess Manager</div></div>
        <div class="meta-foot">Official Digital Receipt · Printed on ${new Date().toLocaleString("en-GB")}</div>
      </div>`
    );
    return;
  }

  const doc = new jsPDF();
  drawPdfHeader(doc, {
    title: "Official Payment & Deposit Receipt",
    subtitle: `Receipt No: ${trxId}`,
    mess,
  });

  autoTable(doc, {
    startY: 40,
    head: [["Field", "Transaction Details"]],
    body: [
      ["Transaction / Receipt ID", trxId],
      ["Verification Status", status.toUpperCase()],
      ["Member Name", item.name || "-"],
      ["Payment Date", formatDate(item.date)],
      ["Payment Method", `${item.method}${item.mode ? ` (${item.mode})` : ""}`],
      ["Sender Wallet / Account", sender],
      ["Amount Paid", pdfMoney(item.amount)],
      ["Remarks / Note", item.note || item.reviewNote || "Monthly mess deposit"],
    ],
    headStyles: { fillColor: [35, 89, 61], textColor: [255, 255, 255] },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 62 } },
    styles: { fontSize: 10, cellPadding: 4 },
  });

  drawPdfSignatures(doc);
  doc.save(`MessMate_Receipt_${safeFileName(trxId)}.pdf`);
}

// ---------- 3. Bazar / Meal Cost Report PDF ----------

export function exportBazarReportPdf({ mess, month, bazar = [], summary, mode = "download" }) {
  const monthLabel = formatMonth(month);
  const listTotal = bazar.reduce((sum, item) => sum + item.amount, 0);

  if (mode === "print") {
    const rows = bazar
      .map(
        (b) => `<tr>
          <td>${formatDate(b.date)}</td>
          <td>${b.purchaserName}</td>
          <td>${b.description || "-"}</td>
          <td>${b.note || "-"}</td>
          <td class="num">${formatMoney(b.amount)}</td>
        </tr>`
      )
      .join("");

    openPrintSheet(
      `${mess.name} - Bazar Report ${monthLabel}`,
      `<div class="banner">
        <div><h1>${mess.name} — Meal Cost (Bazar) Report</h1><p>${mess.address || ""}</p></div>
        <div style="text-align:right"><p><strong>Month:</strong> ${monthLabel}</p><p><strong>Entries:</strong> ${bazar.length}</p></div>
      </div>
      <div class="kpis">
        <div class="kpi"><span>Filtered Bazar Total</span><strong>${formatMoney(listTotal)}</strong></div>
        <div class="kpi"><span>Month Bazar Total</span><strong>${formatMoney(summary.totalBazar)}</strong></div>
        <div class="kpi"><span>Total Meal Units</span><strong>${summary.totalUnits}</strong></div>
        <div class="kpi"><span>Current Meal Rate</span><strong>${formatMoney(summary.mealRate)}</strong></div>
      </div>
      <table>
        <thead><tr><th>Date</th><th>Purchaser</th><th>Description</th><th>Note</th><th class="num">Amount</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="5">No entries found.</td></tr>'}</tbody>
      </table>
      <div class="sigs"><div class="sig-line">Bazar Coordinator</div><div class="sig-line">Mess Manager</div></div>`
    );
    return;
  }

  const doc = new jsPDF();
  drawPdfHeader(doc, {
    title: "Meal Cost (Bazar) Expense Ledger",
    subtitle: `Month: ${monthLabel}  |  Entries: ${bazar.length}`,
    mess,
  });

  autoTable(doc, {
    startY: 38,
    head: [["Listed Total", "Month Total Cost", "Total Meal Units", "Calculated Meal Rate"]],
    body: [[
      pdfMoney(listTotal),
      pdfMoney(summary.totalBazar),
      String(summary.totalUnits),
      pdfMoney(summary.mealRate),
    ]],
    headStyles: { fillColor: [222, 241, 226], textColor: [18, 60, 39] },
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [["Date", "Purchaser", "Items / Description", "Note", "Amount"]],
    body: bazar.map((b) => [
      formatDate(b.date),
      b.purchaserName,
      b.description || "-",
      b.note || "-",
      pdfMoney(b.amount),
    ]),
    foot: [["", "", "", "Total", pdfMoney(listTotal)]],
    headStyles: { fillColor: [35, 89, 61], textColor: [255, 255, 255] },
    footStyles: { fillColor: [242, 241, 237], textColor: [18, 60, 39], fontStyle: "bold" },
    styles: { fontSize: 8.8 },
    columnStyles: { 4: { halign: "right" } },
  });

  drawPdfSignatures(doc);
  doc.save(`${safeFileName(mess.name)}_Bazar_${month}.pdf`);
}

// ---------- 4. Individual Member Monthly Bill PDF ----------

export function exportMemberBillPdf({ mess, member, month, meals = [], deposits = [], mealRate, mode = "download" }) {
  const monthLabel = formatMonth(month);
  const totalUnits = meals.reduce((sum, d) => sum + d.total, 0);
  const totalDeposits = deposits.reduce((sum, d) => sum + d.amount, 0);
  const estimatedCost = mealRate === null || mealRate === undefined ? null : totalUnits * mealRate;
  const netBalance = estimatedCost === null ? null : totalDeposits - estimatedCost;

  if (mode === "print") {
    const mealRows = meals
      .map(
        (d) => `<tr>
          <td>${formatDate(d.date)}</td>
          <td>${d.breakfast || "-"}</td>
          <td>${d.lunch || "-"}</td>
          <td>${d.dinner || "-"}</td>
          <td class="num">${d.guest}</td>
          <td class="num">${d.total}</td>
        </tr>`
      )
      .join("");
    const depRows = deposits
      .map(
        (d) => `<tr>
          <td>${formatDate(d.date)}</td>
          <td>${d.method}</td>
          <td>${d.reference || "-"}</td>
          <td class="num">${formatMoney(d.amount)}</td>
        </tr>`
      )
      .join("");

    openPrintSheet(
      `${member.name} - Bill ${monthLabel}`,
      `<div class="banner">
        <div><h1>Member Monthly Meal & Deposit Bill</h1><p>${mess?.name || ""} · Member: <strong>${member.name}</strong></p></div>
        <div style="text-align:right"><p><strong>Month:</strong> ${monthLabel}</p></div>
      </div>
      <div class="kpis">
        <div class="kpi"><span>Total Meal Units</span><strong>${totalUnits}</strong></div>
        <div class="kpi"><span>Meal Rate</span><strong>${formatMoney(mealRate)}</strong></div>
        <div class="kpi"><span>Meal Cost</span><strong>${formatMoney(estimatedCost)}</strong></div>
        <div class="kpi"><span>Net Balance</span><strong>${formatMoney(netBalance)}</strong></div>
      </div>
      <h2>Daily Meal Log</h2>
      <table>
        <thead><tr><th>Date</th><th>Breakfast</th><th>Lunch</th><th>Dinner</th><th class="num">Guest</th><th class="num">Units</th></tr></thead>
        <tbody>${mealRows || '<tr><td colspan="6">No meals recorded.</td></tr>'}</tbody>
      </table>
      <h2>Deposits Paid (${formatMoney(totalDeposits)})</h2>
      <table>
        <thead><tr><th>Date</th><th>Method</th><th>Reference</th><th class="num">Amount</th></tr></thead>
        <tbody>${depRows || '<tr><td colspan="4">No deposits recorded.</td></tr>'}</tbody>
      </table>
      <div class="sigs"><div class="sig-line">${member.name}</div><div class="sig-line">Mess Manager</div></div>`
    );
    return;
  }

  const doc = new jsPDF();
  drawPdfHeader(doc, {
    title: `Individual Member Statement: ${member.name}`,
    subtitle: `Month: ${monthLabel}`,
    mess,
  });

  autoTable(doc, {
    startY: 38,
    head: [["Member", "Total Units", "Meal Rate", "Total Deposits", "Meal Cost", "Net Balance"]],
    body: [[
      member.name,
      String(totalUnits),
      pdfMoney(mealRate),
      pdfMoney(totalDeposits),
      pdfMoney(estimatedCost),
      pdfMoney(netBalance),
    ]],
    headStyles: { fillColor: [222, 241, 226], textColor: [18, 60, 39] },
    styles: { fontSize: 9 },
  });

  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 8,
    head: [["Date", "Breakfast", "Lunch", "Dinner", "Guest", "Units"]],
    body: meals.map((d) => [
      formatDate(d.date),
      d.breakfast || "-",
      d.lunch || "-",
      d.dinner || "-",
      String(d.guest),
      String(d.total),
    ]),
    headStyles: { fillColor: [35, 89, 61], textColor: [255, 255, 255] },
    styles: { fontSize: 8.5 },
  });

  if (deposits.length > 0) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [["Deposit Date", "Method", "Reference / TrxID", "Amount"]],
      body: deposits.map((d) => [
        formatDate(d.date),
        d.method,
        d.reference || "-",
        pdfMoney(d.amount),
      ]),
      headStyles: { fillColor: [222, 241, 226], textColor: [18, 60, 39] },
      styles: { fontSize: 8.8 },
      columnStyles: { 3: { halign: "right" } },
    });
  }

  drawPdfSignatures(doc);
  doc.save(`${safeFileName(member.name)}_Bill_${month}.pdf`);
}
