/* ============================================================================
 * FILE: frontend-website/src/shared-components/SummaryStatCard.jsx
 * WHAT THIS FILE DOES: Reusable KPI number card (like Total Deposits, Meal Rate, My Balance) and responsive 4-column StatRow grid.
 * CONNECTED TO: Dashboard, Meal Cost, Deposits, AI Assistant, Database Explorer
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Number font size or card border/padding.
 * ============================================================================ */

// components/StatCard.jsx - small card with a label, a number and an optional note
const StatCard = ({ label, value, note, className = "" }) => (
  <div className="panel">
    <div className="mb-1 text-[13px] text-muted">{label}</div>
    <div className={`break-words text-xl font-semibold md:text-[22px] ${className}`}>{value}</div>
    {note && <div className="mt-1 text-xs text-muted">{note}</div>}
  </div>
);

// One row of four cards (two by two on small screens)
export const StatRow = ({ children }) => (
  <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">{children}</div>
);

export default StatCard;
