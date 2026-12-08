
import React from "react";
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

const stats = [
  {
    title: "Site Progress",
    value: "46%",
    description: "Overall construction progress",
    icon: TrendingUp,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    title: "Reports Generated",
    value: "24",
    description: "Total site reports",
    icon: FileText,
    iconBg: "bg-purple-50",
    iconColor: "text-purple-600",
  },
  {
    title: "Active Alerts",
    value: "03",
    description: "Alerts requiring attention",
    icon: Bell,
    iconBg: "bg-orange-50",
    iconColor: "text-orange-600",
  },
];

const systemStatus = [
  {
    name: "Robot Connection",
    status: "Connected",
    icon: Wifi,
  },
  {
    name: "Cloud Processing",
    status: "Operational",
    icon: Cloud,
  },
  {
    name: "Data Synchronization",
    status: "Synchronized",
    icon: Database,
  },
  {
    name: "Site Monitoring",
    status: "Active",
    icon: Activity,
  },
];

const recentReports = [
  {
    name: "Construction Site Report",
    date: "09 Dec 2026",
    time: "10:30 AM",
  },
  {
    name: "Construction Site Report",
    date: "08 Dec 2026",
    time: "04:15 PM",
  },
  {
    name: "Construction Site Report",
    date: "07 Dec 2026",
    time: "11:00 AM",
  },
  {
    name: "Construction Site Report",
    date: "06 Dec 2026",
    time: "02:45 PM",
  },
];

function ProgressCircle({ progress }) {
  const radius = 65;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference - (progress / 100) * circumference;

  return (
    <div className="relative w-40 h-40 mx-auto">
      <svg
        viewBox="0 0 160 160"
        className="w-full h-full -rotate-90"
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
        <span className="text-xs text-slate-500 mt-1">
          Completed
        </span>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <div className="space-y-6">

      {/* PAGE INTRODUCTION */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Site Overview
        </h1>

        <p className="text-sm text-slate-500 mt-1">
          Overview of construction progress and monitoring status
        </p>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">

        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h2 className="text-3xl font-bold text-slate-900 mt-3">
                    {item.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${item.iconBg}`}>
                  <Icon size={24} className={item.iconColor} />
                </div>

              </div>

              <p className="text-xs text-slate-500 mt-4">
                {item.description}
              </p>
            </div>
          );
        })}

      </div>

      {/* PROGRESS AND SYSTEM OVERVIEW */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* SITE PROGRESS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Overall Site Progress
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Current construction completion
              </p>
            </div>

            <TrendingUp className="text-blue-600" size={22} />
          </div>

          <div className="py-4">
            <ProgressCircle progress={46} />
          </div>

          <div className="grid grid-cols-2 gap-4 mt-5">

            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-sm text-slate-500">
                Completed
              </p>

              <p className="text-2xl font-bold text-blue-700 mt-1">
                46%
              </p>
            </div>

            <div className="bg-slate-50 rounded-xl p-4">
              <p className="text-sm text-slate-500">
                Remaining
              </p>

              <p className="text-2xl font-bold text-slate-700 mt-1">
                54%
              </p>
            </div>

          </div>

          <Link
            to="/site-progress"
            className="flex items-center justify-between mt-5 text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            View Site Progress
            <ArrowUpRight size={17} />
          </Link>

        </div>

        {/* SYSTEM OVERVIEW */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              System Overview
            </h2>

            <p className="text-sm text-slate-500 mt-1">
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

                    <div className="bg-blue-50 p-3 rounded-xl">
                      <Icon
                        size={20}
                        className="text-blue-600"
                      />
                    </div>

                    <span className="text-sm font-medium text-slate-700">
                      {item.name}
                    </span>

                  </div>

                  <span className="flex items-center gap-2 text-xs font-semibold text-green-700 bg-green-50 px-3 py-2 rounded-full">
                    <CheckCircle2 size={14} />
                    {item.status}
                  </span>

                </div>
              );
            })}

          </div>

        </div>

      </div>

      {/* RECENT REPORTS */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">

        <div className="flex items-center justify-between mb-5">

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Recent Reports
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              Latest generated construction reports
            </p>
          </div>

          <Link
            to="/reports"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
          >
            View All
            <ArrowUpRight size={16} />
          </Link>

        </div>

        <div className="space-y-3">

          {recentReports.map((report, index) => (
            <div
              key={index}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition"
            >

              <div className="flex items-center gap-3">

                <div className="bg-white p-3 rounded-xl border border-slate-200">
                  <FileText
                    size={20}
                    className="text-blue-600"
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {report.name}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    Report #{240 - index}
                  </p>
                </div>

              </div>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock size={14} />
                {report.date} · {report.time}
              </div>

            </div>
          ))}

        </div>

      </div>

    </div>
  );
}
