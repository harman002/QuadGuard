// Turns stored Lambda results (ROW# items) into dashboard insights. Pure functions, no I/O.
export const ALERT_STATUSES = ["new", "acknowledged", "resolved"];

const roundNo = (r) => Number(String(r || "").replace(/^r/, "")) || 0;

export function sortRows(items) {
  return items
    .filter((i) => i && typeof i.record_id === "string" && i.record_id.startsWith("ROW#") && i.result)
    .map((i) => i.result)
    .sort((a, b) => a.seq - b.seq);
}

export function listRuns(items) {
  const runs = new Map();
  for (const i of items) {
    if (!i.record_id?.startsWith("ROW#")) continue;
    const r = runs.get(i.run_id) || { run_id: i.run_id, rows: 0, last_time: null, last_received: null };
    r.rows += 1;
    const ts = i.result?.timestamp;
    if (ts && (!r.last_time || Date.parse(ts) > Date.parse(r.last_time))) r.last_time = ts;
    // processed_at = when the cloud processed the row (wall clock); used to find the live run
    const at = i.result?.processed_at;
    if (at && (!r.last_received || at > r.last_received)) r.last_received = at;
    runs.set(i.run_id, r);
  }
  // Newest received run first; older runs without processed_at follow, by robot time.
  return [...runs.values()].sort(
    (a, b) =>
      String(b.last_received || "").localeCompare(String(a.last_received || "")) ||
      String(b.last_time).localeCompare(String(a.last_time)) ||
      a.run_id.localeCompare(b.run_id)
  );
}

export function inspectionView(r) {
  return {
    seq: r.seq,
    capture_id: r.capture_id,
    viewpoint_id: r.viewpoint_id,
    round_id: r.round_id,
    timestamp: r.timestamp || null,
    inspection_status: r.inspection_status,
    change: r.change ?? null,
    stage: r.stage ?? null,
    confidence: r.confidence ?? null,
    flags: r.flags || [],
    alerts: r.alerts || [],
    lidar_valid_pct: r.lidar_valid_pct ?? null,
    depth_change_m: r.depth_change_m ?? null,
    lidar_moved: r.lidar_moved ?? null,
    reason: r.reason || "",
    ai_mode: r.ai_mode || null,
    processed_at: r.processed_at || null,
    notification_status: r.notification_status || null
  };
}

export const ackKey = (seq, alert) => `ACK#${String(seq).padStart(3, "0")}#${alert}`;

export function alertList(rows, acks = []) {
  const ackMap = new Map(acks.map((a) => [a.record_id, a]));
  const out = [];
  for (const r of rows) {
    for (const alert of r.alerts || []) {
      const ack = ackMap.get(ackKey(r.seq, alert));
      out.push({
        seq: r.seq,
        alert,
        capture_id: r.capture_id,
        viewpoint_id: r.viewpoint_id,
        round_id: r.round_id,
        timestamp: r.timestamp || null,
        notification_status: r.notification_status || null,
        status: ack?.status || "new",
        by: ack?.by || null,
        at: ack?.at || null
      });
    }
  }
  return out.sort((a, b) => b.seq - a.seq);
}

export function buildInsights(runId, rows, acks = []) {
  const status_counts = {};
  for (const r of rows) status_counts[r.inspection_status] = (status_counts[r.inspection_status] || 0) + 1;

  const modes = [...new Set(rows.map((r) => r.ai_mode).filter(Boolean))];
  const alerts = alertList(rows, acks);

  // Progress history: the progress after the last row of each round. A late row from an
  // earlier round does not move the round back (same rule as processor.py).
  const history = new Map();
  let maxRound = 0;
  for (const r of rows) {
    if (!r.progress) continue;
    maxRound = Math.max(maxRound, roundNo(r.round_id));
    history.set(maxRound, r.progress);
  }
  const latest = rows.length ? rows[rows.length - 1].progress || {} : {};

  return {
    run_id: runId,
    rows: rows.length,
    ai_mode: modes.length === 0 ? null : modes.length === 1 ? modes[0] : "mixed",
    last_received: rows.map((r) => r.processed_at).filter(Boolean).sort().pop() || null,
    last_time: rows.map((r) => r.timestamp).filter(Boolean).sort((a, b) => Date.parse(a) - Date.parse(b)).pop() || null,
    status_counts,
    flagged: rows.filter((r) => (r.flags || []).length > 0).length,
    flag_counts: rows.flatMap((r) => r.flags || []).reduce((m, f) => ({ ...m, [f]: (m[f] || 0) + 1 }), {}),
    alert_count: alerts.length,
    open_alerts: alerts.filter((a) => a.status !== "resolved").length,
    latest_alerts: alerts.slice(0, 5),
    progress: Object.entries(latest).map(([task, p]) => ({ task, ...p })),
    history: [...history.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([round, prog]) => ({
        round: `r${round}`,
        tasks: Object.fromEntries(Object.entries(prog).map(([t, p]) => [t, { actual: p.actual, planned: p.planned }]))
      }))
  };
}
