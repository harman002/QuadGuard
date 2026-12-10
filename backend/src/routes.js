import { Router } from "express";
import rateLimit from "express-rate-limit";
import { sortRows, listRuns, inspectionView, alertList, buildInsights, ackKey } from "./insights.js";
import { writeReport } from "./report.js";

const RUN_ID = /^[A-Za-z0-9_-]{1,100}$/;
const ALERT = /^[a-z_]{1,50}$/;
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function createRouter({ config, store, auth }) {
  const r = Router();

  r.get("/health", (req, res) => res.json({ status: "ok", data_source: config.dataSource }));

  r.post(
    "/auth/login",
    rateLimit({ windowMs: 15 * 60 * 1000, limit: config.loginLimit, standardHeaders: true, legacyHeaders: false, message: { message: "Too many login attempts, try again in 15 minutes" } }),
    wrap(async (req, res) => {
      const result = await auth.login(req.body?.username, req.body?.password);
      if (!result) return res.status(401).json({ message: "Wrong username or password" });
      res.json(result);
    })
  );

  r.use(auth.authenticate);

  r.get("/auth/me", (req, res) => res.json({ user: req.user }));

  r.get("/runs", wrap(async (req, res) => res.json({ runs: listRuns(await store.listRunItems()) })));

  // Loads the rows of one run, 404 if the run has none.
  const loadRun = wrap(async (req, res, next) => {
    const { runId } = req.params;
    if (!RUN_ID.test(runId)) return res.status(400).json({ message: "Invalid run id" });
    const rows = sortRows(await store.getRows(runId));
    if (!rows.length) return res.status(404).json({ message: `No data for run ${runId}` });
    req.run = { runId, rows };
    next();
  });

  r.get("/runs/:runId/insights", loadRun, wrap(async (req, res) => {
    res.json(buildInsights(req.run.runId, req.run.rows, await store.getAcks(req.run.runId)));
  }));

  r.get("/runs/:runId/inspections", loadRun, (req, res) => {
    const { viewpoint, status } = req.query;
    const rows = req.run.rows
      .map(inspectionView)
      .filter((i) => (!viewpoint || i.viewpoint_id === viewpoint) && (!status || i.inspection_status === status));
    res.json({ run_id: req.run.runId, count: rows.length, inspections: rows });
  });

  r.get("/runs/:runId/alerts", loadRun, wrap(async (req, res) => {
    res.json({ run_id: req.run.runId, alerts: alertList(req.run.rows, await store.getAcks(req.run.runId)) });
  }));

  r.patch("/runs/:runId/alerts/:seq/:alert", auth.allowRoles("engineer"), loadRun, wrap(async (req, res) => {
    const seq = Number(req.params.seq);
    const { alert } = req.params;
    const status = req.body?.status;
    if (!["acknowledged", "resolved"].includes(status)) return res.status(400).json({ message: 'status must be "acknowledged" or "resolved"' });
    if (!Number.isInteger(seq) || !ALERT.test(alert)) return res.status(400).json({ message: "Invalid alert" });
    const row = req.run.rows.find((x) => x.seq === seq);
    if (!row || !(row.alerts || []).includes(alert)) return res.status(404).json({ message: "Alert not found" });
    const item = { run_id: req.run.runId, record_id: ackKey(seq, alert), status, by: req.user.username, at: new Date().toISOString() };
    await store.putAck(item);
    const updated = alertList([row], [item]).find((a) => a.alert === alert);
    res.json({ alert: updated });
  }));

  r.get("/runs/:runId/report.pdf", loadRun, wrap(async (req, res) => {
    const acks = await store.getAcks(req.run.runId);
    const insights = buildInsights(req.run.runId, req.run.rows, acks);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="quadguard-${req.run.runId}.pdf"`);
    res.setHeader("Cache-Control", "no-store");
    writeReport(res, { insights, alerts: alertList(req.run.rows, acks), inspections: req.run.rows.map(inspectionView), generatedBy: req.user.username });
  }));

  return r;
}
