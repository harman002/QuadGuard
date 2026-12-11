import { Link } from "react-router-dom";
import { getInsights } from "../services/api";
import { useApi } from "../lib/useApi";
import { useRun } from "../lib/run";
import { pretty, siteTime, progressTone, alertTone } from "../lib/format";
import { Badge, Card, Kpi, Status, Updated } from "../components/ui";

function TaskProgress({ p }) {
  return (
    <div className="py-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="font-medium capitalize text-slate-800">{p.task}</span>
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <span>
            {p.actual}% actual / {p.planned}% planned ({p.variance > 0 ? "+" : ""}
            {p.variance} pp)
          </span>
          <Badge tone={progressTone(p.status)}>{p.status}</Badge>
        </div>
      </div>
      <div className="relative h-3 rounded-full bg-slate-100" title={`Planned ${p.planned}%`}>
        <div className="h-3 rounded-full bg-blue-600" style={{ width: `${Math.min(100, p.actual)}%` }} />
        <div className="absolute -top-1 h-5 w-0.5 bg-slate-800" style={{ left: `${Math.min(100, p.planned)}%` }} />
      </div>
    </div>
  );
}

export default function Overview() {
  const { runId, live } = useRun();
  const { data: i, error, loading, updatedAt } = useApi(() => getInsights(runId), runId, 5000);
  const c = i?.status_counts || {};

  return (
    <Status loading={loading && !i} error={!i && error}>
      {i && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              {live && <Badge tone="red">● LIVE</Badge>} Run <b className="text-slate-700">{i.run_id}</b> · {i.rows}/50 rows · last inspection {siteTime(i.last_time)}
              {i.last_received && ` · received ${new Date(i.last_received).toLocaleTimeString()}`} · AI mode{" "}
              <Badge tone={i.ai_mode === "live" ? "green" : "amber"}>{i.ai_mode || "—"}</Badge>
            </p>
            <span className="flex items-center gap-2">
              {error && <span className="text-xs text-red-600">Refresh failed: {error}</span>}
              <Updated at={updatedAt} />
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
            <Kpi label="Rows received" value={i.rows} />
            <Kpi label="Processed" value={c.processed || 0} hint={`${c.baseline || 0} baseline`} tone="green" />
            <Kpi label="Rejected" value={c.rejected || 0} tone={c.rejected ? "red" : undefined} />
            <Kpi label="Skipped / duplicate" value={(c.not_inspected || 0) + (c.duplicate || 0)} />
            <Kpi label="Flagged rows" value={i.flagged} tone={i.flagged ? "amber" : undefined} />
            <Kpi label="Open alerts" value={i.open_alerts} hint={`${i.alert_count} total`} tone={i.open_alerts ? "red" : "green"} />
          </div>

          <div className="grid gap-6 xl:grid-cols-5">
            <Card title="Progress per task vs plan" className="xl:col-span-3">
              <div className="divide-y divide-slate-100">
                {i.progress.map((p) => (
                  <TaskProgress key={p.task} p={p} />
                ))}
              </div>
              <p className="mt-3 text-xs text-slate-400">Blue bar = verified progress; black line = planned progress for the date.</p>
            </Card>

            <Card title="Latest alerts" action={<Link to="/alerts" className="text-sm font-medium text-blue-600 hover:underline">All alerts</Link>} className="xl:col-span-2">
              {i.latest_alerts.length === 0 ? (
                <p className="text-sm text-slate-500">No alerts in this run.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {i.latest_alerts.map((a) => (
                    <li key={`${a.seq}-${a.alert}`} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <p className="text-sm font-medium capitalize text-slate-800">{pretty(a.alert)}</p>
                        <p className="text-xs text-slate-500">
                          Row {a.seq} · {a.viewpoint_id} · {a.round_id} · {siteTime(a.timestamp)}
                        </p>
                      </div>
                      <Badge tone={alertTone(a.status)}>{a.status}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {Object.keys(i.flag_counts).length > 0 && (
            <Card title="Data quality flags">
              <div className="flex flex-wrap gap-2">
                {Object.entries(i.flag_counts).map(([f, n]) => (
                  <Badge key={f} tone="amber">
                    {pretty(f)} × {n}
                  </Badge>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </Status>
  );
}
