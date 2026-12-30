/* ============================================================================
 * FILE: frontend-website/src/shared-components/LoadingSpinner.jsx
 * WHAT THIS FILE DOES: Shown while a page is loading data from the backend, or displays an error banner if loading failed.
 * CONNECTED TO: All data-driven pages
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Loading text or error display style.
 * ============================================================================ */

// components/Loading.jsx - shown while data is loading. With "error" it shows the problem instead.
const Loading = ({ error }) => (
  <div className="py-16 text-center text-muted" role="status">
    {error ? <p className="text-error">{error}</p> : <span className="loading loading-spinner text-primary" aria-label="Loading" />}
  </div>
);

export default Loading;
