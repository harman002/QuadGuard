import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { login, logout, savedUser, getRuns, errorMessage } from "./services/api";
import { RunContext } from "./lib/run";
import Layout from "./components/layout/MainLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Inspections from "./pages/Inspections";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";

// The chart library is large, so the Progress page loads only when opened.
const Progress = lazy(() => import("./pages/Progress"));

const RUN_KEY = "quadguardRun";

export default function App() {
  const [user, setUser] = useState(savedUser);
  const [runs, setRuns] = useState([]);
  const [runsError, setRunsError] = useState("");
  const [runId, setRunId] = useState(() => localStorage.getItem(RUN_KEY));

  const handleLogout = useCallback(() => {
    logout();
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener("quadguard:logout", handleLogout);
    return () => window.removeEventListener("quadguard:logout", handleLogout);
  }, [handleLogout]);

  // Load the run list after login and every 30 s, so new runs appear while the robot is sending.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = () =>
      getRuns()
        .then((list) => {
          if (cancelled) return;
          setRuns(list);
          setRunsError("");
          setRunId((cur) => (cur && list.some((r) => r.run_id === cur) ? cur : list[0]?.run_id || null));
        })
        .catch((err) => !cancelled && setRunsError(errorMessage(err)));
    load();
    const t = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [user]);

  useEffect(() => {
    if (runId) localStorage.setItem(RUN_KEY, runId);
  }, [runId]);

  const ctx = useMemo(() => ({ runId, runs, user }), [runId, runs, user]);

  const handleLogin = async (username, password) => {
    try {
      setUser(await login(username.trim().toLowerCase(), password));
      return "";
    } catch (err) {
      return errorMessage(err);
    }
  };

  if (!user) return <Login onLogin={handleLogin} />;

  return (
    <RunContext.Provider value={ctx}>
      <Layout user={user} runs={runs} runId={runId} onRunChange={setRunId} onLogout={handleLogout}>
        {runsError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{runsError}</div>}
        {!runsError && runs.length === 0 ? (
          <p className="text-sm text-slate-500">No inspection runs found yet. Start the robot simulator to send data.</p>
        ) : (
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/progress" element={<Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}><Progress /></Suspense>} />
            <Route path="/inspections" element={<Inspections />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </Layout>
    </RunContext.Provider>
  );
}
