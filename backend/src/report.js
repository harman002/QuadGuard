// On-demand PDF report (nothing is stored). Streams straight to the HTTP response.
import PDFDocument from "pdfkit";

const pretty = (s) => String(s ?? "").replace(/_/g, " ");

export function writeReport(stream, { insights, alerts, inspections, generatedBy }) {
  const doc = new PDFDocument({ size: "A4", margin: 48, info: { Title: `QuadGuard report ${insights.run_id}` } });
  doc.pipe(stream);

  const h = (text) => doc.moveDown(0.8).font("Helvetica-Bold").fontSize(13).text(text).moveDown(0.3).font("Helvetica").fontSize(10);
  const row = (cols, widths, bold = false) => {
    const y = doc.y;
    let x = doc.page.margins.left;
    doc.font(bold ? "Helvetica-Bold" : "Helvetica");
    cols.forEach((c, i) => {
      doc.text(String(c ?? "-"), x, y, { width: widths[i] - 6 });
      x += widths[i];
    });
    doc.font("Helvetica");
    doc.x = doc.page.margins.left;
    doc.y = Math.max(doc.y, y + 14);
    if (doc.y > doc.page.height - 70) doc.addPage();
  };

  doc.font("Helvetica-Bold").fontSize(18).text("QuadGuard site inspection report");
  doc.font("Helvetica").fontSize(10).moveDown(0.3);
  doc.text(`Run: ${insights.run_id}`);
  doc.text(`Generated: ${new Date().toISOString().replace("T", " ").slice(0, 19)} UTC by ${generatedBy}`);
  doc.text(`Last inspection time: ${insights.last_time || "-"}`);
  doc.text(`AI mode: ${insights.ai_mode || "-"}${insights.ai_mode === "fixture" ? " (simulated AI results, not real vision inference)" : ""}`);

  h("Progress per task vs plan");
  row(["Task", "Actual %", "Planned %", "Variance (pp)", "Status"], [140, 80, 80, 100, 100], true);
  for (const p of insights.progress) row([p.task, p.actual, p.planned, p.variance > 0 ? `+${p.variance}` : p.variance, p.status], [140, 80, 80, 100, 100]);

  h("Progress history per round (actual / planned %)");
  const tasks = insights.progress.map((p) => p.task);
  const hw = [60, ...tasks.map(() => 150)];
  row(["Round", ...tasks], hw, true);
  for (const r of insights.history) row([r.round, ...tasks.map((t) => (r.tasks[t] ? `${r.tasks[t].actual} / ${r.tasks[t].planned}` : "-"))], hw);

  h("Inspection counts");
  row(["Status", "Rows"], [200, 80], true);
  for (const [k, v] of Object.entries(insights.status_counts)) row([pretty(k), v], [200, 80]);
  row(["Total", insights.rows], [200, 80], true);

  h(`Alerts (${alerts.length})`);
  if (!alerts.length) doc.text("No alerts.");
  else {
    const w = [40, 120, 70, 50, 110, 110];
    row(["Row", "Alert", "Viewpoint", "Round", "Notification", "Status"], w, true);
    for (const a of alerts) row([a.seq, pretty(a.alert), a.viewpoint_id, a.round_id, a.notification_status || "-", a.status + (a.by ? ` (${a.by})` : "")], w);
  }

  const flagged = inspections.filter((i) => i.flags.length);
  h(`Flags (${flagged.length} rows)`);
  if (!flagged.length) doc.text("No flags.");
  else {
    const w = [40, 80, 70, 50, 260];
    row(["Row", "Capture", "Viewpoint", "Round", "Flags"], w, true);
    for (const i of flagged) row([i.seq, i.capture_id, i.viewpoint_id, i.round_id, i.flags.map(pretty).join(", ")], w);
  }

  doc.moveDown(1).fontSize(8).fillColor("#555")
    .text("Generated on demand from processed inspection results. Photos are not stored. LiDAR thresholds are design assumptions; this report is not a live safety system.");
  doc.end();
}
