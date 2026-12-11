import { useMemo, useState } from "react";
import { getInspections } from "../services/api";
import { useApi } from "../lib/useApi";
import { useRun } from "../lib/run";
import { pretty, siteTime, statusTone } from "../lib/format";
import { Badge, Card, Status, Updated } from "../components/ui";

const num = (v, d = 2) => (v == null ? "—" : Number(v).toFixed(d));
const selectCls = "rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-blue-500";

export default function Inspections() {
  const { runId } = useRun();
  const { data, error, loading, updatedAt, reload } = useApi(() => getInspections(runId), runId, 5000);
  const [viewpoint, setViewpoint] = useState("");
  const [status, setStatus] = useState("");
  const [flaggedOnly, setFlaggedOnly] = useState(false);

  const rows = useMemo(() => data || [], [data]);
  const viewpoints = useMemo(() => [...new Set(rows.map((r) => r.viewpoint_id))].sort(), [rows]);
  const statuses = useMemo(() => [...new Set(rows.map((r) => r.inspection_status))].sort(), [rows]);
  const shown = rows.filter(
    (r) => (!viewpoint || r.viewpoint_id === viewpoint) && (!status || r.inspection_status === status) && (!flaggedOnly || r.flags.length || r.alerts.length)
  );

  return (
    <Card
      title={`Inspection results (${shown.length} of ${rows.length})`}
      action={
        <span className="flex items-center gap-3">
          <Updated at={updatedAt} />
          <button onClick={reload} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50">
            Refresh
          </button>
        </span>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <select value={viewpoint} onChange={(e) => setViewpoint(e.target.value)} className={selectCls} aria-label="Viewpoint filter">
          <option value="">All viewpoints</option>
          {viewpoints.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={selectCls} aria-label="Status filter">
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {pretty(s)}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-slate-600">
          <input type="checkbox" checked={flaggedOnly} onChange={(e) => setFlaggedOnly(e.target.checked)} />
          Only flags / alerts
        </label>
      </div>

      <Status loading={loading} error={error} empty={!shown.length && "No rows match these filters."}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                {["#", "Round", "Viewpoint", "Time (site)", "Status", "Change", "Stage", "Conf.", "LiDAR valid", "Depth Δ (m)", "Moved", "Flags / alerts"].map((h) => (
                  <th key={h} className="px-2 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {shown.map((r) => (
                <tr key={r.seq} className="hover:bg-slate-50">
                  <td className="px-2 py-2 text-slate-500">{r.seq}</td>
                  <td className="px-2 py-2">{r.round_id}</td>
                  <td className="px-2 py-2">{r.viewpoint_id}</td>
                  <td className="whitespace-nowrap px-2 py-2">{siteTime(r.timestamp)}</td>
                  <td className="px-2 py-2">
                    <Badge tone={statusTone(r.inspection_status)}>{pretty(r.inspection_status)}</Badge>
                  </td>
                  <td className="px-2 py-2">{r.change ? pretty(r.change) : "—"}</td>
                  <td className="px-2 py-2">{r.stage ? pretty(r.stage) : "—"}</td>
                  <td className="px-2 py-2">{num(r.confidence)}</td>
                  <td className="px-2 py-2">{r.lidar_valid_pct == null ? "—" : `${r.lidar_valid_pct}%`}</td>
                  <td className="px-2 py-2">{num(r.depth_change_m, 3)}</td>
                  <td className="px-2 py-2">{r.lidar_moved == null ? "—" : r.lidar_moved ? "yes" : "no"}</td>
                  <td className="px-2 py-2">
                    <div className="flex flex-wrap gap-1">
                      {r.alerts.map((a) => (
                        <Badge key={a} tone="red">
                          {pretty(a)}
                        </Badge>
                      ))}
                      {r.flags.map((f) => (
                        <Badge key={f} tone="amber">
                          {pretty(f)}
                        </Badge>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Status>
    </Card>
  );
}
