import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import { login, logout, savedUser, getRuns, errorMessage, wakeUp } from "./services/api";
import { RunContext, LIVE } from "./lib/run";
import Layout from "./components/layout/MainLayout";
import Login from "./pages/Login";
import Overview from "./pages/Overview";
import Inspections from "./pages/Inspections";
import Alerts from "./pages/Alerts";
import Reports from "./pages/Reports";

// The chart library is large, so the Progress page loads only when opened.
const Progress = lazy(() => import("./pages/Progress"));

const RUN_KEY = "quadguardRunChoice"; // new key so everyone starts on Live

export default function App() {
  const [user, setUser] = useState(savedUser);
  const [runs, setRuns] = useState([]);
  const [runsError, setRunsError] = useState("");
  // Default: follow the live (newest) run. A run picked by hand stays selected.
  const [choice, setChoice] = useState(() => localStorage.getItem(RUN_KEY) || LIVE);

  const handleLogout = useCallback(() => {
    logout();
    setUser(null);
  }, []);

  // Wake the backend while the user is still typing their password.
  useEffect(() => {
    wakeUp();
  }, []);

  useEffect(() => {
    window.addEventListener("quadguard:logout", handleLogout);
    return () => window.removeEventListener("quadguard:logout", handleLogout);
  }, [handleLogout]);

  // Load the run list after login and every 10 s, so a new robot run shows up almost at once.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const load = () =>
      getRuns()
        .then((list) => {
          if (cancelled) return;
          setRuns(list);
          setRunsError("");
        })
        .catch((err) => !cancelled && setRunsError(errorMessage(err)));
    load();
    const t = setInterval(load, 10000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [user]);

  useEffect(() => {
    localStorage.setItem(RUN_KEY, choice);
  }, [choice]);

  const runId = choice === LIVE || !runs.some((r) => r.run_id === choice) ? runs[0]?.run_id || null : choice;

  const ctx = useMemo(() => ({ runId, runs, user, live: choice === LIVE }), [runId, runs, user, choice]);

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
      <Layout user={user} runs={runs} choice={choice} runId={runId} onRunChange={setChoice} onLogout={handleLogout}>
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
