import { useState } from "react";
import { getAlerts, updateAlert, errorMessage } from "../services/api";
import { useApi } from "../lib/useApi";
import { useRun } from "../lib/run";
import { pretty, siteTime, alertTone } from "../lib/format";
import { Badge, Card, Status, Updated } from "../components/ui";

const DESCRIPTION = {
  unexpected_change: "A change was detected at a viewpoint where no work was planned.",
  work_stalled: "No progress seen at a work area for two inspection rounds in a row."
};

export default function Alerts() {
  const { runId, user } = useRun();
  const canEdit = user?.role === "engineer";
  const { data, error, loading, updatedAt, reload } = useApi(() => getAlerts(runId), runId, 5000);
  const [filter, setFilter] = useState("open");
  const [busy, setBusy] = useState("");
  const [actionError, setActionError] = useState("");

  const alerts = (data || []).filter((a) => filter === "all" || (filter === "open" ? a.status !== "resolved" : a.status === filter));

  async function setStatus(a, status) {
    const key = `${a.seq}-${a.alert}`;
    setBusy(key);
    setActionError("");
    try {
      await updateAlert(runId, a.seq, a.alert, status);
      await reload();
    } catch (err) {
      setActionError(errorMessage(err));
    } finally {
      setBusy("");
    }
  }

  return (
    <Card
      title="Alerts"
      action={
        <span className="flex items-center gap-3">
          <Updated at={updatedAt} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm" aria-label="Alert filter">
            <option value="open">Open (new + acknowledged)</option>
            <option value="new">New</option>
            <option value="acknowledged">Acknowledged</option>
            <option value="resolved">Resolved</option>
            <option value="all">All</option>
          </select>
        </span>
      }
    >
      {!canEdit && <p className="mb-3 text-xs text-slate-500">View only. A site engineer can acknowledge or resolve alerts.</p>}
      {actionError && <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{actionError}</div>}

      <Status loading={loading} error={error} empty={!alerts.length && (data?.length ? "No alerts with this status." : "No alerts in this run.")}>
        <ul className="divide-y divide-slate-100">
          {alerts.map((a) => {
            const key = `${a.seq}-${a.alert}`;
            return (
              <li key={key} className="flex flex-wrap items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold capitalize text-slate-800">{pretty(a.alert)}</p>
                    <Badge tone={alertTone(a.status)}>{a.status}</Badge>
                    {a.notification_status && <Badge tone="gray">notification {a.notification_status}</Badge>}
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{DESCRIPTION[a.alert] || ""}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Row {a.seq} · {a.capture_id} · viewpoint {a.viewpoint_id} · round {a.round_id} · {siteTime(a.timestamp)}
                    {a.by && ` · ${a.status} by ${a.by} at ${new Date(a.at).toLocaleString()}`}
                  </p>
                </div>
                {canEdit && a.status !== "resolved" && (
                  <div className="flex gap-2">
                    {a.status === "new" && (
                      <button
                        disabled={busy === key}
                        onClick={() => setStatus(a, "acknowledged")}
                        className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      disabled={busy === key}
                      onClick={() => setStatus(a, "resolved")}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      Resolve
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </Status>
    </Card>
  );
}
