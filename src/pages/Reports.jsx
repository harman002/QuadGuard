
import React, { useState } from "react";
import {
  FileText,
  Search,
  CalendarDays,
  Clock3,
  Files,
  FileCheck,
  ArrowUpRight,
  Download,
} from "lucide-react";

const Reports = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const reportHistory = [
    {
      id: 1,
      name: "Construction Site Report",
      date: "Dec 08, 2026",
      time: "10:30 AM",
    },
    {
      id: 2,
      name: "Construction Site Report",
      date: "Dec 07, 2026",
      time: "04:15 PM",
    },
    {
      id: 3,
      name: "Construction Site Report",
      date: "Dec 06, 2026",
      time: "11:45 AM",
    },
    {
      id: 4,
      name: "Construction Site Report",
      date: "Dec 05, 2026",
      time: "02:20 PM",
    },
    {
      id: 5,
      name: "Construction Site Report",
      date: "Dec 04, 2026",
      time: "09:10 AM",
    },
    {
      id: 6,
      name: "Construction Site Report",
      date: "Dec 03, 2026",
      time: "03:40 PM",
    },
    {
      id: 7,
      name: "Construction Site Report",
      date: "Dec 02, 2026",
      time: "12:05 PM",
    },
    {
      id: 8,
      name: "Construction Site Report",
      date: "Dec 01, 2026",
      time: "05:25 PM",
    },
  ];

  const filteredReports = reportHistory.filter((report) =>
    `${report.name} ${report.date} ${report.time}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen w-full bg-[#f7f9fc] p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View and manage construction site reports
          </p>
        </div>

        <div className="flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-600 shadow-sm">
          <CalendarDays size={17} className="text-blue-600" />
          December 08, 2026
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Reports
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-800">
                24
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Reports in the archive
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Files size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Latest Report
              </p>
              <h2 className="mt-3 text-xl font-bold text-slate-800">
                Dec 08, 2026
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Generated at 10:30 AM
              </p>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <FileCheck size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Report History */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Section Header */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Report History
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Previously generated construction site reports
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-6 py-4">Report Name</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Time</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredReports.map((report) => (
                <tr
                  key={report.id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <FileText size={19} />
                      </div>

                      <span className="text-sm font-semibold text-slate-800">
                        {report.name}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <CalendarDays
                        size={15}
                        className="text-slate-400"
                      />
                      {report.date}
                    </div>
                  </td>

                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                      <Clock3
                        size={15}
                        className="text-slate-400"
                      />
                      {report.time}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td
                    colSpan="3"
                    className="px-6 py-12 text-center text-sm text-slate-500"
                  >
                    No reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Report List */}
        <div className="divide-y divide-slate-100 md:hidden">
          {filteredReports.map((report) => (
            <div key={report.id} className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <FileText size={19} />
                </div>

                <h3 className="text-sm font-semibold text-slate-800">
                  {report.name}
                </h3>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  {report.date}
                </span>

                <span className="flex items-center gap-1.5">
                  <Clock3 size={14} />
                  {report.time}
                </span>
              </div>
            </div>
          ))}

          {filteredReports.length === 0 && (
            <div className="px-5 py-12 text-center text-sm text-slate-500">
              No reports found.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing {filteredReports.length} of {reportHistory.length} sample reports
          </p>

          <p className="text-xs text-slate-400">
            QuadGuard Report Archive
          </p>
        </div>
      </div>
    </div>
  );
};

export default Reports;
