import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { getInsights } from "../services/api";
import { useApi } from "../lib/useApi";
import { useRun } from "../lib/run";
import { progressTone } from "../lib/format";
import { Badge, Card, Status, Updated } from "../components/ui";

function TaskChart({ task, history, latest }) {
  const data = history.map((h) => ({ round: h.round, Actual: h.tasks[task]?.actual ?? null, Planned: h.tasks[task]?.planned ?? null }));
  return (
    <Card
      title={<span className="capitalize">{task}</span>}
      action={latest && <Badge tone={progressTone(latest.status)}>{latest.status} ({latest.variance > 0 ? "+" : ""}{latest.variance} pp)</Badge>}
    >
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 16, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="round" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v) => `${v}%`} />
            <Legend />
            <Line isAnimationActive={false} type="stepAfter" dataKey="Actual" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line isAnimationActive={false} type="linear" dataKey="Planned" stroke="#64748b" strokeDasharray="6 4" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

export default function Progress() {
  const { runId } = useRun();
  const { data: i, error, loading, updatedAt } = useApi(() => getInsights(runId), runId, 5000);

  return (
    <Status loading={loading && !i} error={!i && error} empty={i && !i.history.length && "No progress data in this run yet."}>
      {i && (
        <div className="space-y-6">
          <div className="flex justify-between">
            <p className="text-sm text-slate-500">Verified task progress after each inspection round, compared with the planned schedule.</p>
            <Updated at={updatedAt} />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            {i.progress.map((p) => (
              <TaskChart key={p.task} task={p.task} history={i.history} latest={p} />
            ))}
          </div>
        </div>
      )}
    </Status>
  );
}
