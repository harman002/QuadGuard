import { useState } from "react";
import { Download } from "lucide-react";
import { downloadReport, errorMessage, getInsights } from "../services/api";
import { useApi } from "../lib/useApi";
import { useRun } from "../lib/run";
import { siteTime } from "../lib/format";
import { Card, Status } from "../components/ui";

export default function Reports() {
  const { runId } = useRun();
  const { data: i, error, loading } = useApi(() => getInsights(runId), runId);
  const [busy, setBusy] = useState(false);
  const [dlError, setDlError] = useState("");

  async function download() {
    setBusy(true);
    setDlError("");
    try {
      await downloadReport(runId);
    } catch (err) {
      setDlError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Inspection report (PDF)">
      <p className="text-sm text-slate-600">
        The report is generated on demand from the latest processed results. It contains progress per task vs plan, progress per round,
        inspection counts, alerts with their status, and flagged rows.
      </p>
      <Status loading={loading} error={error}>
        {i && (
          <dl className="my-5 grid max-w-lg grid-cols-2 gap-y-2 text-sm">
            <dt className="text-slate-500">Run</dt>
            <dd className="font-medium">{i.run_id}</dd>
            <dt className="text-slate-500">Rows</dt>
            <dd>{i.rows}</dd>
            <dt className="text-slate-500">Last inspection</dt>
            <dd>{siteTime(i.last_time)}</dd>
            <dt className="text-slate-500">Alerts (open / total)</dt>
            <dd>
              {i.open_alerts} / {i.alert_count}
            </dd>
            <dt className="text-slate-500">AI mode</dt>
            <dd>{i.ai_mode}</dd>
          </dl>
        )}
      </Status>
      {dlError && <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">{dlError}</div>}
      <button
        onClick={download}
        disabled={busy || !runId}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
      >
        <Download size={17} />
        {busy ? "Generating…" : `Download PDF for ${runId}`}
      </button>
    </Card>
  );
}
