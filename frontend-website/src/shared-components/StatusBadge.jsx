/* ============================================================================
 * FILE: frontend-website/src/shared-components/StatusBadge.jsx
 * WHAT THIS FILE DOES: Small colored pill tag (green, amber, red, grey) used for Verified, Pending, Rejected, Done, Missed, Manager, etc.
 * CONNECTED TO: PaymentTransactionsTable, Dashboard, Schedule, AI Assistant, Database Explorer
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Badge color classes in COLORS.
 * ============================================================================ */

// components/Badge.jsx - small coloured label (role, status)
const COLORS = {
  green: "border-primary bg-mint text-dark",
  grey: "border-[#dcdbd6] bg-sand text-muted",
  red: "border-error bg-error/10 text-error",
  amber: "border-[#d99b26] bg-[#fef6e4] text-[#7a4f01]",
};

const Badge = ({ color = "grey", children }) => (
  <span className={`inline-block whitespace-nowrap rounded border px-2 py-px text-xs font-semibold ${COLORS[color]}`}>
    {children}
  </span>
);

export default Badge;
