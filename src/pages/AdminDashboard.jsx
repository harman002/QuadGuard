
import React, { useEffect, useState } from "react";
import {
  TrendingUp,
  FileText,
  Bell,
  CheckCircle2,
  Cloud,
  Wifi,
  Database,
  Activity,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";

// ---------------- PROGRESS CIRCLE ----------------

function ProgressCircle({ progress }) {
  const radius = 65;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative mx-auto h-40 w-40">
      <svg
        viewBox="0 0 160 160"
        className="h-full w-full -rotate-90"
      >
        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="12"
        />

        <circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="#2563EB"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-slate-900">
          {progress}%
        </span>

        <span className="mt-1 text-xs text-slate-500">
          Completed
        </span>
      </div>
    </div>
  );
}

// ---------------- ADMIN DASHBOARD ----------------

export default function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/dashboard");

        if (isMounted) {
          setDashboard(response.data);
        }
      } catch (err) {
        console.error("Admin dashboard error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard data."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  // ---------------- LOADING ----------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mt-4 text-sm text-slate-500">
            Loading Admin Dashboard...
          </p>
        </div>
      </div>
    );
  }

  // ---------------- ERROR ----------------

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Dashboard Loading Failed
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  // ---------------- BACKEND DATA ----------------

  const progress = Math.min(
    100,
    Math.max(0, Number(dashboard?.siteProgress || 0))
  );

  const reportsCount = Number(dashboard?.reportsCount || 0);
  const alertsCount = Number(dashboard?.alertsCount || 0);

  const recentReports = dashboard?.recentReports || [];

  const stats = [
    {
      title: "Site Progress",
      value: `${progress}%`,
      description: "Overall construction progress",
      icon: TrendingUp,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Reports Generated",
      value: reportsCount,
      description: "Total site reports",
      icon: FileText,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
    },
    {
      title: "Active Alerts",
      value: String(alertsCount).padStart(2, "0"),
      description: "Alerts requiring attention",
      icon: Bell,
      iconBg: "bg-orange-50",
      iconColor: "text-orange-600",
    },
  ];

  // Reflect actual current integration state.
  const systemStatus = [
    {
      name: "Backend API",
      status: "Connected",
      icon: Wifi,
      active: true,
    },
    {
      name: "Cloud Processing",
      status: "Not Connected",
      icon: Cloud,
      active: false,
    },
    {
      name: "Data Synchronization",
      status: "Local Database",
      icon: Database,
      active: false,
    },
    {
      name: "Site Monitoring",
      status: "Awaiting Telemetry",
      icon: Activity,
      active: false,
    },
  ];

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ---------------- UI ----------------

  return (
    <div className="space-y-6">

      {/* PAGE INTRODUCTION */}

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Site Overview
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Overview of construction progress and monitoring status
        </p>
      </div>

      {/* KPI CARDS */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-bold text-slate-900">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.iconBg}`}>
                  <Icon size={24} className={item.iconColor} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* PROGRESS AND SYSTEM OVERVIEW */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* SITE PROGRESS */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Overall Site Progress
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Current construction completion
              </p>
            </div>

            <TrendingUp className="text-blue-600" size={22} />
          </div>

          <div className="py-4">
            <ProgressCircle progress={progress} />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-sm text-slate-500">
                Completed
              </p>

              <p className="mt-1 text-2xl font-bold text-blue-700">
                {progress}%
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm text-slate-500">
                Remaining
              </p>

              <p className="mt-1 text-2xl font-bold text-slate-700">
                {100 - progress}%
              </p>
            </div>
          </div>

          <Link
            to="/site-progress"
            className="mt-5 flex items-center justify-between text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View Site Progress
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* SYSTEM OVERVIEW */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              System Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current system operational status
            </p>
          </div>

          <div className="space-y-4">
            {systemStatus.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.name}
                  className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-blue-50 p-3">
                      <Icon
                        size={20}
                        className="text-blue-600"
                      />
                    </div>

                    <span className="text-sm font-medium text-slate-700">
                      {item.name}
                    </span>
                  </div>

                  <span
                    className={`flex items-center gap-2 rounded-full px-3 py-2 text-xs font-semibold ${
                      item.active
                        ? "bg-green-50 text-green-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.active ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Clock size={14} />
                    )}

                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RECENT REPORTS */}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Reports
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Latest generated construction reports
            </p>
          </div>

          <Link
            to="/reports"
            className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>
        </div>

        <div className="space-y-3">
          {recentReports.length > 0 ? (
            recentReports.slice(0, 5).map((report) => (
              <div
                key={report.id}
                className="flex flex-col justify-between gap-3 rounded-xl bg-slate-50 p-4 transition hover:bg-slate-100 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-3">
                    <FileText
                      size={20}
                      className="text-blue-600"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {report.title || "Construction Site Report"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Report ID: {report.id}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock size={14} />
                  {formatDate(report.createdAt)}
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
              <FileText
                size={30}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 text-sm font-semibold text-slate-600">
                No reports available
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Reports will appear here when created.
              </p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
