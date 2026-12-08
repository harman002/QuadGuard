
import React, { useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Users,
} from "lucide-react";

import Layout from "./components/layout/MainLayout";

import AdminDashboard from "./pages/AdminDashboard";
import ProjectManagerDashboard from "./pages/ProjectManagerDashboard";
import SiteMapping from "./pages/SiteMapping";
import SiteProgress from "./pages/SiteProgress";
import Reports from "./pages/Reports";
import Alerts from "./pages/Alerts";
import SettingsPage from "./pages/Settings";

import logo from "./assets/logo001.png";

// Internal authentication data.
// Credentials are not displayed anywhere on the login page.
const USERS = [
  {
    email: "admin@quadguard.com",
    password: "Quad@12345",
    role: "admin",
    name: "Admin",
  },
  {
    email: "projectmanager@quadguard.com",
    password: "Project@12345",
    role: "projectmanager",
    name: "Project Manager",
  },
];

// ---------------- LOGIN LOGO ----------------

function LoginLogo() {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-3 flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">
        <img
          src={logo}
          alt="QuadGuard Logo"
          className="h-full w-full object-contain"
        />
      </div>

      <h1 className="text-3xl font-extrabold tracking-wide">
        <span className="text-sky-500">QUAD</span>
        <span className="text-slate-900">GUARD</span>
      </h1>

      <p className="mt-1 text-sm text-slate-500">
        Construction Site Monitoring
      </p>
    </div>
  );
}

// ---------------- LOGIN PAGE ----------------

function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    const result = onLogin(email, password);

    if (result) {
      setError(result);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">

        <LoginLogo />

        <div className="mb-7 mt-8 text-center">
          <h2 className="text-2xl font-bold text-slate-800">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Sign in to access your QuadGuard dashboard
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Email */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                autoComplete="username"
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          {/* Password */}

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-12 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {/* Error */}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Login Button */}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white shadow-md transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </form>

        <p className="mt-7 text-center text-xs text-slate-400">
          © 2026 QuadGuard. All rights reserved.
        </p>

      </div>
    </div>
  );
}

// ---------------- USER MANAGEMENT ----------------

function UserManagement() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-3">
          <Users className="text-blue-600" size={25} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-800">
            User Management
          </h2>

          <p className="text-sm text-slate-500">
            Manage platform users and access.
          </p>
        </div>
      </div>
    </div>
  );
}

// ---------------- APPLICATION ----------------

function AppContent() {
  const navigate = useNavigate();

  const [session, setSession] = useState(() => {
    try {
      const savedSession = localStorage.getItem("quadguardSession");

      if (!savedSession) return null;

      const parsedSession = JSON.parse(savedSession);

      const validUser = USERS.find(
        (user) =>
          user.email === parsedSession.email &&
          user.role === parsedSession.role
      );

      if (!validUser) {
        localStorage.removeItem("quadguardSession");
        return null;
      }

      return {
        email: validUser.email,
        role: validUser.role,
        name: validUser.name,
      };
    } catch {
      localStorage.removeItem("quadguardSession");
      return null;
    }
  });

  // ---------------- LOGIN HANDLER ----------------

  const handleLogin = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();

    const foundUser = USERS.find(
      (user) =>
        user.email.toLowerCase() === normalizedEmail &&
        user.password === password
    );

    if (!foundUser) {
      return "Invalid email or password. Please try again.";
    }

    const userSession = {
      email: foundUser.email,
      role: foundUser.role,
      name: foundUser.name,
    };

    try {
      localStorage.setItem(
        "quadguardSession",
        JSON.stringify(userSession)
      );

      setSession(userSession);
      navigate("/", { replace: true });

      return "";
    } catch {
      return "Unable to save your session. Please check browser storage.";
    }
  };

  // ---------------- LOGOUT HANDLER ----------------

  const handleLogout = () => {
    localStorage.removeItem("quadguardSession");
    setSession(null);
    navigate("/", { replace: true });
  };

  // ---------------- LOGIN CHECK ----------------

  if (!session) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const isAdmin = session.role === "admin";

  // ---------------- DASHBOARD ROUTES ----------------

  return (
    <Layout user={session} onLogout={handleLogout}>
      <Routes>

        {/* Dashboard */}

        <Route
          path="/"
          element={
            isAdmin ? (
              <AdminDashboard />
            ) : (
              <ProjectManagerDashboard />
            )
          }
        />

        {/* Site Mapping */}

        <Route
          path="/site-mapping"
          element={
            isAdmin ? (
              <Navigate to="/" replace />
            ) : (
              <SiteMapping />
            )
          }
        />

        {/* Site Progress */}

        <Route
          path="/site-progress"
          element={<SiteProgress />}
        />

        {/* Reports */}

        <Route
          path="/reports"
          element={<Reports />}
        />

        {/* Alerts */}

        <Route
          path="/alerts"
          element={
            isAdmin ? (
              <Navigate to="/" replace />
            ) : (
              <Alerts />
            )
          }
        />

        {/* Settings */}

        <Route
          path="/settings"
          element={
            isAdmin ? (
              <Navigate to="/" replace />
            ) : (
              <SettingsPage />
            )
          }
        />

        {/* User Management */}

        <Route
          path="/users"
          element={
            isAdmin ? (
              <Navigate to="/" replace />
            ) : (
              <UserManagement />
            )
          }
        />

        {/* Invalid Routes */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </Layout>
  );
}

// ---------------- ROOT APP ----------------

export default function App() {
  return <AppContent />;
}
