// Display helpers.
export const pretty = (s) => String(s ?? "").replace(/_/g, " ");
// Timestamps keep the site's own offset (+05:30); show them as site local time.
export const siteTime = (ts) => (ts ? ts.replace("T", " ").slice(0, 16) : "—");

export const statusTone = (s) =>
  ({ processed: "green", baseline: "blue", not_inspected: "gray", duplicate: "gray", rejected: "red" })[s] || "gray";
export const progressTone = (s) => ({ ahead: "green", "on plan": "blue", behind: "red" })[s] || "gray";
export const alertTone = (s) => ({ new: "red", acknowledged: "amber", resolved: "green" })[s] || "gray";
export const roleName = (r) => ({ engineer: "Site Engineer", pm: "Project Manager" })[r] || r;
