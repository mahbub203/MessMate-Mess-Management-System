/* ============================================================================
 * FILE: frontend-website/src/pages/12-database-explorer/DatabaseExplorerPage.jsx
 * WHAT THIS FILE DOES: Live MongoDB Database Explorer page (/db-explorer, Manager only): displays connection status, all 12 MongoDB collections with live counts, schema fields, and Table/JSON document viewer.
 * CONNECTED TO: api-connections/databaseExplorerApi.js and backend databaseExplorerController.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Default selected collection ('users') or default row count (25).
 * ============================================================================ */

// pages/DbExplorer/DbExplorer.jsx
// Live MongoDB Database Explorer: shows connection status, all 12 collections, schemas, table view & raw JSON documents.

import { useEffect, useState } from "react";
import { FiCode, FiDatabase, FiRefreshCw, FiTable } from "react-icons/fi";
import { getDbCollection, getDbOverview } from "../../api-connections/databaseExplorerApi";
import Badge from "../../shared-components/StatusBadge";
import Loading from "../../shared-components/LoadingSpinner";
import PageHead from "../../shared-components/PageTitleHeader";
import StatCard, { StatRow } from "../../shared-components/SummaryStatCard";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";

function formatCell(value) {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (Array.isArray(value)) return `[${value.length} items]`;
  if (typeof value === "object") return JSON.stringify(value);
  const str = String(value);
  return str.length > 42 ? `${str.slice(0, 42)}…` : str;
}

const DbExplorer = () => {
  const { messId, isManager } = useMess();
  const [selected, setSelected] = useState("users");
  const [viewMode, setViewMode] = useState("table"); // "table" | "json"
  const [limit, setLimit] = useState(25);

  const overview = useFetch(() => (isManager ? getDbOverview(messId) : Promise.resolve(null)), [messId, isManager]);
  const colData = useFetch(
    () => (isManager && selected ? getDbCollection(messId, selected, limit) : Promise.resolve(null)),
    [messId, isManager, selected, limit]
  );

  useEffect(() => {
    if (overview.data?.collections?.length && !overview.data.collections.some((c) => c.collectionName === selected)) {
      setSelected(overview.data.collections[0].collectionName);
    }
  }, [overview.data, selected]);

  if (!isManager) {
    return (
      <section className="panel">
        <h2 className="mb-2">Manager Access Required</h2>
        <p className="text-muted">Only the mess manager can inspect the live MongoDB Database Explorer.</p>
      </section>
    );
  }

  if (!overview.data) return <Loading error={overview.error} />;

  const db = overview.data;
  const activeMeta = db.collections.find((c) => c.collectionName === selected);
  const docs = colData.data?.documents || [];
  const columns = docs.length > 0 ? Object.keys(docs[0]).filter((k) => k !== "__v") : [];

  const handleRefresh = () => {
    overview.reload();
    colData.reload();
  };

  return (
    <>
      <PageHead
        title="MongoDB Database Explorer"
        subtitle={`Live inspection of ${db.host}/${db.databaseName} (MongoDB v${db.serverVersion})`}
      >
        <Badge color="green">{db.status}</Badge>
        <button type="button" className="btn btn-line" onClick={handleRefresh}>
          <FiRefreshCw size={15} /> Refresh Live Data
        </button>
      </PageHead>

      <StatRow>
        <StatCard label="Database Name" value={db.databaseName} note={`Host: ${db.host}`} />
        <StatCard label="Connection Status" value={db.status} className="credit" note={`MongoDB v${db.serverVersion}`} />
        <StatCard label="Collections (Tables)" value={db.collectionCount} note="Mongoose schemas" />
        <StatCard label="Total Documents" value={db.totalDocuments.toLocaleString("en-BD")} note="Live records in DB" />
      </StatRow>

      <div className="grid items-start gap-4 lg:grid-cols-[260px_1fr]">
        {/* ---------- Collections Sidebar ---------- */}
        <section className="panel">
          <div className="mb-2.5 flex items-center gap-2">
            <FiDatabase className="text-primary" size={16} />
            <h2>Collections ({db.collectionCount})</h2>
          </div>
          <div className="space-y-1">
            {db.collections.map((col) => {
              const active = col.collectionName === selected;
              return (
                <button
                  key={col.collectionName}
                  type="button"
                  onClick={() => setSelected(col.collectionName)}
                  className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                    active ? "bg-mint font-semibold text-dark" : "hover:bg-[#eef1ee]"
                  }`}
                >
                  <span>
                    {col.collectionName}
                    <span className="block text-[11px] font-normal text-muted">Model: {col.modelName}</span>
                  </span>
                  <span className="rounded bg-white px-2 py-0.5 text-xs font-semibold text-dark border border-line">
                    {col.count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ---------- Selected Collection Inspector ---------- */}
        <div className="grid min-w-0 gap-4">
          {activeMeta && (
            <section className="panel">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h2>
                  Schema: <span className="font-mono text-primary">{activeMeta.collectionName}</span> ({activeMeta.modelName})
                </h2>
                <span className="text-xs text-muted">{activeMeta.indexCount} MongoDB index{activeMeta.indexCount === 1 ? "" : "es"}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeMeta.fields.map((field) => (
                  <span
                    key={field.name}
                    className="rounded border border-line bg-[#fafaf8] px-2 py-1 text-xs"
                  >
                    <strong className="font-mono text-dark">{field.name}</strong>
                    <span className="ml-1 text-muted">: {field.type}</span>
                    {field.required && <span className="ml-1 text-error">*</span>}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section className="panel">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2>Documents in {selected}</h2>
                {colData.data && (
                  <p className="text-xs text-muted">
                    Showing latest {colData.data.showing} of {colData.data.total} MongoDB documents
                  </p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="control !w-auto"
                  aria-label="Row limit"
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                >
                  <option value={10}>10 rows</option>
                  <option value={25}>25 rows</option>
                  <option value={50}>50 rows</option>
                  <option value={100}>100 rows</option>
                </select>
                <div className="flex gap-1">
                  <button
                    type="button"
                    className={`btn btn-sm ${viewMode === "table" ? "btn-primary" : "btn-line"}`}
                    onClick={() => setViewMode("table")}
                  >
                    <FiTable size={14} /> Table
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${viewMode === "json" ? "btn-primary" : "btn-line"}`}
                    onClick={() => setViewMode("json")}
                  >
                    <FiCode size={14} /> JSON
                  </button>
                </div>
              </div>
            </div>

            {!colData.data ? (
              <Loading error={colData.error} />
            ) : docs.length === 0 ? (
              <p className="empty">No documents in {selected} yet.</p>
            ) : viewMode === "json" ? (
              <pre className="max-h-[520px] overflow-auto rounded-lg border border-line bg-[#18201c] p-3.5 text-xs text-[#dff5e5]">
                {JSON.stringify(docs, null, 2)}
              </pre>
            ) : (
              <div className="table-wrap max-h-[520px]">
                <table className="data-table text-xs">
                  <thead>
                    <tr>
                      {columns.map((col) => (
                        <th key={col} className="font-mono">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((doc, idx) => (
                      <tr key={doc._id || idx}>
                        {columns.map((col) => (
                          <td key={col} className="whitespace-nowrap font-mono">
                            {formatCell(doc[col])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default DbExplorer;
