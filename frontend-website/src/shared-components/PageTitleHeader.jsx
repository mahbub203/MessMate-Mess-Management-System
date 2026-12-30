/* ============================================================================
 * FILE: frontend-website/src/shared-components/PageTitleHeader.jsx
 * WHAT THIS FILE DOES: Standard top title bar for every page (page H1 title, subtitle, and right-aligned action buttons).
 * CONNECTED TO: Every page inside a mess
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Header spacing or typography.
 * ============================================================================ */

// components/PageHead.jsx - page title on the left, month box and buttons on the right
const PageHead = ({ title, subtitle, children }) => (
  <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1>{title}</h1>
      {subtitle && <p className="mt-0.5 text-muted">{subtitle}</p>}
    </div>
    <div className="flex flex-wrap items-end gap-2.5">{children}</div>
  </div>
);

export default PageHead;
