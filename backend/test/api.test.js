// API tests on DATA_SOURCE=fixture (fixtures/fixture-01.json). No AWS calls.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { loadConfig } from "../src/config.js";
import { createApp } from "../src/app.js";

const ORIGIN = "https://quadguard-test.netlify.app";
const RUN = "fixture-01";
let server, base, engineer, pm;

function makeEnv(extra = {}) {
  return {
    NODE_ENV: "test",
    DATA_SOURCE: "fixture",
    JWT_SECRET: "t".repeat(40),
    FRONTEND_ORIGIN: ORIGIN,
    USERS_JSON: JSON.stringify([
      { username: "eng", role: "engineer", passwordHash: bcrypt.hashSync("eng-password-1", 4) },
      { username: "pm", role: "pm", passwordHash: bcrypt.hashSync("pm-password-1", 4) }
    ]),
    ...extra
  };
}

async function start(env) {
  const s = createApp(loadConfig(env)).listen(0);
  await new Promise((r) => s.once("listening", r));
  return { s, url: `http://127.0.0.1:${s.address().port}/api` };
}

const call = (path, { token, ...opts } = {}) =>
  fetch(base + path, {
    ...opts,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) }
  });
const login = async (username, password) => (await (await call("/auth/login", { method: "POST", body: JSON.stringify({ username, password }) })).json()).token;

before(async () => {
  ({ s: server, url: base } = await start(makeEnv()));
  engineer = await login("eng", "eng-password-1");
  pm = await login("pm", "pm-password-1");
});
after(() => server.close());

test("config rejects missing secrets and plain passwords", () => {
  assert.throws(() => loadConfig(makeEnv({ JWT_SECRET: "" })), /JWT_SECRET/);
  assert.throws(() => loadConfig(makeEnv({ USERS_JSON: '[{"username":"a","role":"pm","password":"x"}]' })), /bcrypt/);
  assert.throws(() => loadConfig(makeEnv({ USERS_JSON: '[{"username":"a","role":"admin","passwordHash":"$2b$04$x"}]' })), /role/);
});

test("health is public, other routes need login", async () => {
  assert.equal((await call("/health")).status, 200);
  assert.equal((await call("/runs")).status, 401);
  assert.equal((await call("/runs", { token: "garbage" })).status, 401);
});

test("login rejects wrong password and returns a role", async () => {
  const bad = await call("/auth/login", { method: "POST", body: JSON.stringify({ username: "eng", password: "nope" }) });
  assert.equal(bad.status, 401);
  const me = await (await call("/auth/me", { token: engineer })).json();
  assert.deepEqual(me.user, { username: "eng", name: "eng", role: "engineer" });
  assert.ok(engineer && pm);
});

test("CORS only allows FRONTEND_ORIGIN", async () => {
  const ok = await call("/health", { headers: { Origin: ORIGIN } });
  assert.equal(ok.headers.get("access-control-allow-origin"), ORIGIN);
  const other = await call("/health", { headers: { Origin: "https://evil.example" } });
  assert.equal(other.headers.get("access-control-allow-origin"), null);
});

test("runs lists fixture-01 with 50 rows", async () => {
  const { runs } = await (await call("/runs", { token: pm })).json();
  const run = runs.find((r) => r.run_id === RUN);
  assert.equal(run.rows, 50);
  assert.match(run.last_time, /^2026-12-/);
});

test("insights match the expected deterministic results (README section 9)", async () => {
  const i = await (await call(`/runs/${RUN}/insights`, { token: pm })).json();
  assert.deepEqual(i.status_counts, { baseline: 6, processed: 37, not_inspected: 2, duplicate: 1, rejected: 4 });
  assert.equal(i.rows, 50);
  assert.equal(i.flagged, 10);
  assert.equal(i.alert_count, 3);
  assert.equal(i.ai_mode, "fixture");
  const east = i.progress.find((p) => p.task === "east wall");
  const north = i.progress.find((p) => p.task === "north wall");
  assert.deepEqual([east.actual, east.planned, east.variance, east.status], [90, 70, 20, "ahead"]);
  assert.deepEqual([north.actual, north.planned, north.variance, north.status], [70, 100, -30, "behind"]);
  assert.deepEqual(i.history.map((h) => h.round), ["r1", "r2", "r3", "r4", "r5", "r6", "r7", "r8"]);
  assert.deepEqual(i.history[0].tasks["east wall"], { actual: 30, planned: 10 });
});

test("unknown or invalid run", async () => {
  assert.equal((await call("/runs/nope-99/insights", { token: pm })).status, 404);
  assert.equal((await call("/runs/bad%20id/insights", { token: pm })).status, 400);
});

test("inspections: 50 rows, filters, no photo data", async () => {
  const res = await call(`/runs/${RUN}/inspections`, { token: pm });
  const text = await res.text();
  assert.ok(!/_b64|\/9j\//.test(text), "no photo data in API");
  const { inspections } = JSON.parse(text);
  assert.equal(inspections.length, 50);
  const r50 = inspections.find((x) => x.seq === 50);
  assert.deepEqual(r50.flags, ["camera_lidar_disagree"]);
  assert.equal(r50.lidar_moved, true);
  const vp05 = await (await call(`/runs/${RUN}/inspections?viewpoint=vp05`, { token: pm })).json();
  assert.ok(vp05.count > 0 && vp05.inspections.every((x) => x.viewpoint_id === "vp05"));
  const rej = await (await call(`/runs/${RUN}/inspections?status=rejected`, { token: pm })).json();
  assert.equal(rej.count, 4);
});

test("alerts default to new; only engineer can update", async () => {
  const { alerts } = await (await call(`/runs/${RUN}/alerts`, { token: pm })).json();
  assert.deepEqual(alerts.map((a) => [a.seq, a.alert, a.status]), [
    [47, "unexpected_change", "new"],
    [29, "work_stalled", "new"],
    [21, "unexpected_change", "new"]
  ]);
  const body = JSON.stringify({ status: "acknowledged" });
  assert.equal((await call(`/runs/${RUN}/alerts/21/unexpected_change`, { method: "PATCH", token: pm, body })).status, 403);
  assert.equal((await call(`/runs/${RUN}/alerts/21/unexpected_change`, { method: "PATCH", token: engineer, body: '{"status":"deleted"}' })).status, 400);
  assert.equal((await call(`/runs/${RUN}/alerts/22/unexpected_change`, { method: "PATCH", token: engineer, body })).status, 404);

  const ok = await call(`/runs/${RUN}/alerts/21/unexpected_change`, { method: "PATCH", token: engineer, body });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).alert.status, "acknowledged");
  await call(`/runs/${RUN}/alerts/29/work_stalled`, { method: "PATCH", token: engineer, body: '{"status":"resolved"}' });

  const after = (await (await call(`/runs/${RUN}/alerts`, { token: pm })).json()).alerts;
  const a21 = after.find((a) => a.seq === 21);
  assert.equal(a21.status, "acknowledged");
  assert.equal(a21.by, "eng");
  const ins = await (await call(`/runs/${RUN}/insights`, { token: pm })).json();
  assert.equal(ins.open_alerts, 2);
});

test("report.pdf is generated on demand", async () => {
  const res = await call(`/runs/${RUN}/report.pdf`, { token: pm });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/pdf");
  const buf = Buffer.from(await res.arrayBuffer());
  assert.equal(buf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(buf.length > 2000);
});

test("login is rate limited", async () => {
  const { s, url } = await start(makeEnv({ LOGIN_RATE_LIMIT: "3" }));
  try {
    const codes = [];
    for (let n = 0; n < 4; n++) {
      codes.push((await fetch(url + "/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"username":"x","password":"y"}' })).status);
    }
    assert.deepEqual(codes, [401, 401, 401, 429]);
  } finally {
    s.close();
  }
});
