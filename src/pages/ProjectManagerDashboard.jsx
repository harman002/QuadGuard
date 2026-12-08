
import React from "react";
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

const ProjectManagerDashboard = () => {
  const tasks = [
    {
      title: "Capture Site Entrance View",
      description: "Record the current construction condition",
      location: "Site Entrance",
      icon: Camera,
    },
    {
      title: "Capture Building Front View",
      description: "Review visible construction progress",
      location: "Building Front",
      icon: Camera,
    },
    {
      title: "Inspect Cement Bag Quantity",
      description: "Check the remaining cement inventory",
      location: "Material Storage Area",
      icon: Package,
    },
    {
      title: "Inspect Brick Stock",
      description: "Review available brick quantity",
      location: "Brick Storage Area",
      icon: Boxes,
    },
  ];

  const reports = [
    { title: "Construction Site Report", date: "Dec 08, 2026" },
    { title: "Material Inspection Report", date: "Dec 06, 2026" },
    { title: "Daily Site Inspection Report", date: "Dec 04, 2026" },
  ];

  const progress = 46;
  const circumference = 2 * Math.PI * 48;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="w-full min-h-screen bg-[#f7f9fc] p-4 sm:p-6 lg:p-8">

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

        <Link to="/site-progress" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Site Progress</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-800">46%</h2>
              <p className="mt-2 text-xs text-slate-500">Overall construction progress</p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <TrendingUp size={23} />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-blue-600" style={{ width: "46%" }} />
            </div>
            <ArrowUpRight size={18} className="ml-3 text-slate-400" />
          </div>
        </Link>

        <Link to="/reports" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Reports Generated</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-800">24</h2>
              <p className="mt-2 text-xs text-slate-500">Available project reports</p>
            </div>
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <FileText size={23} />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-indigo-600">View reports</span>
            <ArrowUpRight size={18} className="text-slate-400" />
          </div>
        </Link>

        <Link to="/alerts" className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Active Alerts</p>
              <h2 className="mt-3 text-3xl font-bold text-slate-800">03</h2>
              <p className="mt-2 text-xs text-slate-500">Site issues requiring attention</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <AlertTriangle size={23} />
            </div>
          </div>
          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-medium text-amber-600">Review alerts</span>
            <ArrowUpRight size={18} className="text-slate-400" />
          </div>
        </Link>
      </div>

      {/* MAIN CONTENT */}
      <div className="mb-7 grid grid-cols-1 gap-6 xl:grid-cols-5">

        {/* PROGRESS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Construction Progress</h2>
              <p className="mt-1 text-sm text-slate-500">Overall project completion</p>
            </div>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <TrendingUp size={20} />
            </div>
          </div>

          <div className="my-8 flex flex-col items-center">
            <div className="relative h-40 w-40">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 110 110">
                <circle cx="55" cy="55" r="48" fill="none" stroke="#e8eef5" strokeWidth="9" />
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
                <span className="text-3xl font-bold text-slate-800">46%</span>
                <span className="mt-1 text-xs text-slate-500">Completed</span>
              </div>
            </div>
            <span className="mt-4 rounded-full bg-blue-50 px-4 py-1.5 text-xs font-semibold text-blue-700">
              In Progress
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs text-slate-500">Completed</p>
              <p className="mt-1 text-xl font-bold text-slate-800">46%</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Remaining</p>
              <p className="mt-1 text-xl font-bold text-slate-800">54%</p>
            </div>
          </div>

          <Link to="/site-progress" className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-blue-200 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50">
            View Progress Details <ArrowRight size={16} />
          </Link>
        </div>

        {/* DAILY INSPECTION TASKS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-3">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800">Inspection Activities</h2>
            <p className="mt-1 text-sm text-slate-500">
              Site inspection activities for project monitoring
            </p>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => {
              const Icon = task.icon;

              return (
                <div key={task.title} className="flex items-start gap-4 rounded-xl border border-slate-100 p-4 transition hover:border-blue-100 hover:bg-blue-50/30">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={20} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-slate-800">{task.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">{task.description}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                      <MapPin size={13} />
                      {task.location}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
            <ClipboardList size={14} />
            Illustrative inspection activities
          </div>
        </div>
      </div>

      {/* BOTTOM CONTENT */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* RECENT REPORTS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Recent Reports</h2>
              <p className="mt-1 text-sm text-slate-500">Latest project reports</p>
            </div>
            <Link to="/reports" className="flex items-center gap-1 text-xs font-semibold text-blue-600">
              View All <ArrowRight size={15} />
            </Link>
          </div>

          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.title} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileText size={19} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-slate-800">{report.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">{report.date}</p>
                </div>
                <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">
                  Generated
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* MATERIAL SNAPSHOT */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-800">Material Inventory</h2>
            <p className="mt-1 text-sm text-slate-500">Current available material stock</p>
          </div>

          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package size={19} className="text-blue-600" />
                  <span className="text-sm font-semibold text-slate-800">Cement Bags</span>
                </div>
                <span className="text-sm font-bold text-slate-800">180 remaining</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-blue-600" style={{ width: "36%" }} />
              </div>
              <p className="mt-2 text-xs text-slate-500">36% of initial stock remaining</p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Boxes size={19} className="text-indigo-600" />
                  <span className="text-sm font-semibold text-slate-800">Bricks</span>
                </div>
                <span className="text-sm font-bold text-slate-800">7,000 remaining</span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-indigo-600" style={{ width: "35%" }} />
              </div>
              <p className="mt-2 text-xs text-slate-500">35% of initial stock remaining</p>
            </div>
          </div>

          <Link to="/site-progress" className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-blue-200 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50">
            View Material Details <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <p className="mt-5 text-xs text-slate-400">
        Dashboard figures and inspection activities are illustrative sample data.
      </p>
    </div>
  );
};

export default ProjectManagerDashboard;
