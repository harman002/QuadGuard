
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  TrendingUp,
  FileText,
  AlertTriangle,
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  Camera,
  Package,
  Boxes,
  MapPin,
  ClipboardList,
} from "lucide-react";

import api from "../services/api";

const ProjectManagerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [viewpoints, setViewpoints] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [dashboardResponse, materialsResponse, viewpointsResponse] =
          await Promise.all([
            api.get("/dashboard"),
            api.get("/materials"),
            api.get("/viewpoints"),
          ]);

        if (!isMounted) return;

        setDashboard(dashboardResponse.data);
        setMaterials(materialsResponse.data.items || []);
        setViewpoints(
          (viewpointsResponse.data.items || []).filter(
            (item) => item.status !== "archived"
          )
        );
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard data. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const progress = Math.min(
    100,
    Math.max(0, Number(dashboard?.siteProgress || 0))
  );

  const reports = dashboard?.recentReports || [];
  const alertsCount = Number(dashboard?.alertsCount || 0);
  const reportsCount = Number(dashboard?.reportsCount || 0);

  const circumference = 2 * Math.PI * 48;
  const offset = circumference - (progress / 100) * circumference;

  const totalCement = materials.reduce(
    (total, item) => total + Number(item.cementBags || 0),
    0
  );

  const totalBricks = materials.reduce(
    (total, item) => total + Number(item.bricks || 0),
    0
  );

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

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#f7f9fc]">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading dashboard data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-6 rounded-xl border border-red-200 bg-red-50 p-5">
        <p className="font-semibold text-red-700">
          Dashboard could not be loaded
        </p>
        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#f7f9fc] p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Project Manager Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor construction progress, inspections and project reports
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
          <CalendarDays size={17} className="text-blue-600" />
          Project Overview
        </div>
      </div>

      {/* KPI CARDS */}

      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

        {/* SITE PROGRESS */}

        <Link
          to="/site-progress"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Site Progress
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                {progress}%
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                Overall construction progress
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <TrendingUp size={23} />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>

            <ArrowUpRight size={18} className="ml-3 text-slate-400" />
          </div>
        </Link>

        {/* REPORTS */}

        <Link
          to="/reports"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Reports Generated
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                {reportsCount}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                Available project reports
              </p>
            </div>

            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <FileText size={23} />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-indigo-600">
              View reports
            </span>

            <ArrowUpRight size={18} className="text-slate-400" />
          </div>
        </Link>

        {/* ALERTS */}

        <Link
          to="/alerts"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active Alerts
              </p>

              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                {String(alertsCount).padStart(2, "0")}
              </h2>

              <p className="mt-2 text-xs text-slate-500">
                Site issues requiring attention
              </p>
            </div>

            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <AlertTriangle size={23} />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-amber-600">
              Review alerts
            </span>

            <ArrowUpRight size={18} className="text-slate-400" />
          </div>
        </Link>
      </div>

      {/* MAIN CONTENT */}

      <div className="mb-7 grid grid-cols-1 gap-6 xl:grid-cols-5">

        {/* CONSTRUCTION PROGRESS */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Construction Progress
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Overall project completion
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="my-8 flex flex-col items-center">
            <div className="relative h-40 w-40">
              <svg
                className="h-full w-full -rotate-90"
                viewBox="0 0 110 110"
              >
                <circle
                  cx="55"
                  cy="55"
                  r="48"
                  fill="none"
                  stroke="#e8eef5"
                  strokeWidth="9"
                />

                <circle
                  cx="55"
                  cy="55"
                  r="48"
                  fill="none"
                  stroke="#2563eb"
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-slate-800">
                  {progress}%
                </span>

                <span className="mt-1 text-xs text-slate-500">
                  Completed
                </span>
              </div>
            </div>

            <span className="mt-4 rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
              {progress >= 100
                ? "Completed"
                : progress > 0
                  ? "In Progress"
                  : "Not Started"}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs text-slate-500">Completed</p>
              <p className="mt-1 text-xl font-bold text-slate-800">
                {progress}%
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="mt-1 text-xl font-bold text-slate-800">
                {100 - progress}%
              </p>
            </div>
          </div>

          <Link
            to="/site-progress"
            className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-blue-200 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            View Progress Details
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* INSPECTION ACTIVITIES */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-3">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800">
              Inspection Activities
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Site viewpoints saved for project monitoring
            </p>
          </div>

          <div className="space-y-3">
            {viewpoints.length > 0 ? (
              viewpoints.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-100 hover:bg-blue-50/30"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Camera size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-800">
                      {task.name}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {task.instructions || "Site inspection viewpoint"}
                    </p>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={13} />
                      {typeof task.position === "string"
                        ? task.position
                        : "Saved site viewpoint"}
                    </div>
                  </div>

                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold capitalize text-blue-700">
                    {task.status || "pending"}
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <Camera className="mx-auto text-slate-300" size={30} />

                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No inspection viewpoints available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Add viewpoints to display inspection activities here.
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
            <ClipboardList size={14} />
            Data retrieved from backend
          </div>
        </div>
      </div>

      {/* BOTTOM CONTENT */}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* RECENT REPORTS */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Recent Reports
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Latest project reports
              </p>
            </div>

            <Link
              to="/reports"
              className="flex items-center gap-1 text-xs font-semibold text-blue-600"
            >
              View All
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="space-y-3">
            {reports.length > 0 ? (
              reports.slice(0, 5).map((report) => (
                <div
                  key={report.id}
                  className="flex items-center gap-3 rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <FileText size={19} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-slate-800">
                      {report.title || "Site Inspection Report"}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(report.createdAt)}
                    </p>
                  </div>

                  <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">
                    Generated
                  </span>
                </div>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center">
                <FileText className="mx-auto text-slate-300" size={30} />

                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No reports available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Generated reports will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* MATERIAL INVENTORY */}

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800">
              Material Inventory
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Current recorded material quantities
            </p>
          </div>

          <div className="space-y-6">

            {/* CEMENT */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package size={19} className="text-blue-600" />

                  <span className="text-sm font-semibold text-slate-800">
                    Cement Bags
                  </span>
                </div>

                <span className="text-sm font-bold text-slate-800">
                  {totalCement.toLocaleString("en-IN")} remaining
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Total quantity recorded in backend
              </p>
            </div>

            {/* BRICKS */}

            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Boxes size={19} className="text-indigo-600" />

                  <span className="text-sm font-semibold text-slate-800">
                    Bricks
                  </span>
                </div>

                <span className="text-sm font-bold text-slate-800">
                  {totalBricks.toLocaleString("en-IN")} remaining
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-500">
                Total quantity recorded in backend
              </p>
            </div>

            {materials.length === 0 && (
              <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                No material inventory records found.
              </p>
            )}
          </div>

          <Link
            to="/site-progress"
            className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-blue-200 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
          >
            View Material Details
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-400">
        Dashboard information is fetched from the QuadGuard backend.
      </p>
    </div>
  );
};

export default ProjectManagerDashboard;
