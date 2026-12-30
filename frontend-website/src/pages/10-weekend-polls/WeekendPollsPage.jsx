/* ============================================================================
 * FILE: frontend-website/src/pages/10-weekend-polls/WeekendPollsPage.jsx
 * WHAT THIS FILE DOES: Weekend Poll page (/polls): lists active, draft, and completed weekend special dinner polls.
 * CONNECTED TO: PollVoteCard.jsx, CreatePollPopup.jsx, weekendPollApi.js
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Page title and section headings.
 * ============================================================================ */

// pages/Polls/Polls.jsx - Weekend Poll: list with a filter, and the create pop-up

import { useState } from "react";
import { getPolls } from "../../api-connections/weekendPollApi";
import Loading from "../../shared-components/LoadingSpinner";
import PageHead from "../../shared-components/PageTitleHeader";
import useFetch from "../../context-and-hooks/useFetch";
import useMess from "../../context-and-hooks/useMess";
import CreatePollModal from "./CreatePollPopup";
import PollCard from "./PollVoteCard";

const Polls = () => {
  const { messId, isManager } = useMess();
  const [filter, setFilter] = useState("all");
  const [creating, setCreating] = useState(false);
  const { data: polls, error, reload } = useFetch(() => getPolls(messId), [messId]);
  if (!polls) return <Loading error={error} />;
  const shown = polls.filter((poll) => filter === "all" || poll.kind === filter);

  return (
    <>
      <PageHead title="Weekend Poll">
        {isManager && <button className="btn btn-primary" onClick={() => setCreating(true)}>+ Create poll</button>}
      </PageHead>
      <section className="panel">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2>Polls</h2>
          <select className="control !w-auto" aria-label="Show polls" value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        {shown.length === 0 && <p className="empty">No polls to show.</p>}
        <div className="grid gap-3">
          {shown.map((poll) => <PollCard key={poll.id} poll={poll} onChanged={reload} />)}
        </div>
      </section>
      {creating && <CreatePollModal onClose={() => setCreating(false)} onSaved={reload} />}
    </>
  );
};

export default Polls;
