/* ============================================================================
 * FILE: frontend-website/src/context-and-hooks/useMess.jsx
 * WHAT THIS FILE DOES: Shortcut hook used by pages to read mess details, messId, and isManager flag.
 * CONNECTED TO: MessContext.jsx
 * WHAT YOU CAN SAFELY CHANGE HERE:
 *   - Usually does not need edits.
 * ============================================================================ */

// hooks/useMess.jsx - the open mess: { mess, messId, isManager, reloadMess, unread, refreshUnread }
import { useContext } from "react";
import { MessContext } from "./MessContext";

const useMess = () => useContext(MessContext);

export default useMess;
