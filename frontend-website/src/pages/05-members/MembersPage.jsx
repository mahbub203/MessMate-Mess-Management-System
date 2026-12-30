/* ============================================================================
 * FILE: frontend-website/src/pages/05-members/MembersPage.jsx
 * WHAT THIS FILE DOES: Members page (/members): lists all mess members, pending join requests, and allows Manager to add or remove members.
 * CONNECTED TO: MemberCard.jsx, AddMemberPopup.jsx, MemberHistorySection.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Page heading, subtitle, or member list layout.
 * ============================================================================ */

// pages/Members/Members.jsx
// Member cards with search, role filter, add / remove member and one member's history.

import { useState } from "react";
import { getMembers, removeMember } from "../../api-connections/memberApi";
import JoinRequests from "../../shared-components/PendingJoinRequestsCard";
import Loading from "../../shared-components/LoadingSpinner";
import PageHead from "../../shared-components/PageTitleHeader";
import StatCard, { StatRow } from "../../shared-components/SummaryStatCard";
import { getSummary } from "../../api-connections/messApi";
import useAuth from "../../context-and-hooks/useAuth";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";
import { confirmAction, showError, showSuccess } from "../../helpers/popupAlerts";
import { currentMonth, formatMoney } from "../../helpers/moneyAndDateFormat";
import AddMemberModal from "./AddMemberPopup";
import MemberCard from "./MemberCard";
import MemberHistory from "./MemberHistorySection";

const Members = () => {
  const { user } = useAuth();
  const { messId, isManager } = useMess();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [adding, setAdding] = useState(false);
  const [historyOf, setHistoryOf] = useState(null); // the member whose history is open
  const { data, error, reload } = useFetch(
    () => Promise.all([getMembers(messId, currentMonth()), getSummary(messId, currentMonth())]),
    [messId]
  );
  if (!data) return <Loading error={error} />;
  const [members, summary] = data;

  // ---------- Search and role filter ----------
  const words = search.trim().toLowerCase();
  const shown = members.filter((member) => {
    const text = `${member.name} ${member.phone || ""} ${member.email || ""}`.toLowerCase();
    return (role === "all" || member.role === role) && text.includes(words);
  });

  // ---------- Remove ----------
  const handleRemove = async (member) => {
    const isSure = await confirmAction(`Remove ${member.name} from this mess? Their old records will stay.`, "Remove");
    if (!isSure) return;
    try {
      await removeMember(messId, member.userId);
      showSuccess("Member removed.");
      if (historyOf?.userId === member.userId) setHistoryOf(null);
    } catch (err) {
      showError(err.message);
    }
    reload();
  };

  return (
    <>
      <PageHead title="Members">
        {isManager && <button className="btn btn-primary" onClick={() => setAdding(true)}>+ Add member</button>}
      </PageHead>

      <StatRow>
        <StatCard label="Total members" value={members.length} />
        <StatCard label="Managers" value={members.filter((member) => member.role === "manager").length} />
        <StatCard label="Meals this month" value={summary.totalUnits} />
        <StatCard label="Deposits this month" value={formatMoney(summary.totalDeposits)} />
      </StatRow>

      {isManager && <div className="mb-4"><JoinRequests onApproved={reload} /></div>}

      {/* ---------- Member cards ---------- */}
      <section className="panel mb-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2>{shown.length} members</h2>
          <div className="flex w-full gap-2 sm:w-auto">
            <input type="search" className="control sm:w-56" placeholder="Search name, phone, email" aria-label="Search members"
              value={search} onChange={(event) => setSearch(event.target.value)} />
            <select className="control !w-auto shrink-0" aria-label="Role filter" value={role} onChange={(event) => setRole(event.target.value)}>
              <option value="all">All roles</option>
              <option value="manager">Manager</option>
              <option value="member">Member</option>
            </select>
          </div>
        </div>
        {shown.length === 0 && <p className="empty">No members match the search.</p>}
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((member) => (
            <MemberCard
              key={member.userId}
              member={member}
              isSelf={member.userId === user.id}
              onRemove={isManager && member.role !== "manager" ? () => handleRemove(member) : null}
              onHistory={isManager || member.userId === user.id ? () => setHistoryOf(member) : null}
            />
          ))}
        </ul>
      </section>

      {historyOf && <MemberHistory key={historyOf.userId} member={historyOf} onClose={() => setHistoryOf(null)} />}
      {adding && <AddMemberModal onClose={() => setAdding(false)} onAdded={reload} />}
    </>
  );
};

export default Members;
