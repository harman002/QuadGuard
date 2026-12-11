import { useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

import Sidebar from "./Sidebar";
import { MENU } from "../../lib/menu";
import { siteTime } from "../../lib/format";
import { LIVE } from "../../lib/run";

function Layout({ user, runs, choice, runId, onRunChange, onLogout, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const page = MENU.find((m) => m.path === location.pathname)?.name || "Overview";

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Sidebar user={user} isOpen={mobileOpen} onClose={() => setMobileOpen(false)} onLogout={onLogout} />

      <div className="min-h-screen lg:ml-64">
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-2 shadow-sm lg:px-8">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
              <Menu size={23} />
            </button>
            <h2 className="text-lg font-bold text-[#101d38]">{page}</h2>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600">
            <span className="hidden sm:inline">Run</span>
            <select
              value={choice === LIVE ? LIVE : runId || ""}
              onChange={(e) => onRunChange(e.target.value)}
              disabled={!runs.length}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {!runs.length && <option value="">No runs yet</option>}
              {runs.length > 0 && <option value={LIVE}>● Live – newest run ({runs[0].run_id})</option>}
              {runs.map((r) => (
                <option key={r.run_id} value={r.run_id}>
                  {r.run_id} · {r.rows} rows · {siteTime(r.last_time)}
                </option>
              ))}
            </select>
          </label>
        </header>

        <main className="min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
