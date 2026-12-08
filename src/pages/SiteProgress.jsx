
import {
  Building2,
  CheckCircle2,
  Clock3,
  Package,
  CalendarDays,
  TrendingUp,
} from "lucide-react";

const SiteProgress = () => {
  const progress = 46;

  const materials = [
    {
      name: "Cement Bags",
      remaining: "180",
      unit: "bags",
      total: "500 bags",
      percentage: 36,
    },
    {
      name: "Bricks",
      remaining: "7,000",
      unit: "units",
      total: "20,000 units",
      percentage: 35,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Site Progress
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor construction progress and material availability
          </p>
        </div>

        {/* Overall Construction Progress */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3">
              <Building2 className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Overall Construction Progress
              </h2>
              <p className="text-sm text-slate-500">
                Current completion status of the construction site
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-8 py-4 sm:flex-row sm:justify-around">
            {/* Circular Progress */}
            <div
              className="relative flex h-48 w-48 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#2563eb ${progress * 3.6}deg, #e2e8f0 0deg)`,
              }}
            >
              <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full bg-white">
                <span className="text-4xl font-bold text-blue-600">
                  {progress}%
                </span>
                <span className="mt-1 text-sm text-slate-500">
                  Completed
                </span>
              </div>
            </div>

            <div className="w-full max-w-sm space-y-5">
              <div>
                <span className="text-sm text-slate-500">
                  Construction Status
                </span>
                <div className="mt-2">
                  <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
                    In Progress
                  </span>
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-600">
                    Overall Completion
                  </span>
                  <span className="font-semibold text-blue-600">
                    {progress}%
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <p className="text-sm leading-6 text-slate-500">
                The project is currently progressing, with 46% of the
                overall construction work completed.
              </p>
            </div>
          </div>
        </section>

        {/* Progress Summary */}
        <section>
          <h2 className="mb-4 text-lg font-semibold text-slate-800">
            Progress Summary
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-green-50 p-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
              <p className="mt-4 text-sm text-slate-500">
                Work Completed
              </p>
              <h3 className="mt-1 text-3xl font-bold text-slate-800">
                46%
              </h3>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-orange-50 p-3">
                  <Clock3 className="h-6 w-6 text-orange-600" />
                </div>
                <span className="text-sm font-medium text-orange-600">
                  Remaining
                </span>
              </div>
              <p className="mt-4 text-sm text-slate-500">
                Work Remaining
              </p>
              <h3 className="mt-1 text-3xl font-bold text-slate-800">
                54%
              </h3>
            </div>
          </div>
        </section>

        {/* Material Inventory Status */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3">
              <Package className="h-6 w-6 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Material Inventory Status
              </h2>
              <p className="text-sm text-slate-500">
                Estimated remaining material quantity
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {materials.map((material) => (
              <div
                key={material.name}
                className="rounded-xl border border-slate-200 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-slate-800">
                    {material.name}
                  </h3>
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    Available
                  </span>
                </div>

                <div className="mt-5">
                  <p className="text-3xl font-bold text-slate-800">
                    {material.remaining}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {material.unit} remaining
                  </p>
                </div>

                <div className="mt-5">
                  <div className="mb-2 flex justify-between text-xs text-slate-500">
                    <span>Remaining Stock</span>
                    <span>{material.percentage}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-green-500"
                      style={{ width: `${material.percentage}%` }}
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Total quantity: {material.total}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-5 text-xs text-slate-400">
            Material quantities are illustrative estimates and should be
            updated using actual inspection results.
          </p>
        </section>

        {/* Project Timeline - Last Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3">
              <CalendarDays className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Project Timeline
              </h2>
              <p className="text-sm text-slate-500">
                Project schedule and estimated completion
              </p>
            </div>
          </div>

          <div className="relative ml-3 space-y-8 border-l-2 border-slate-200 pl-7">
            <div className="relative">
              <span className="absolute -left-[35px] top-1 h-4 w-4 rounded-full border-4 border-green-100 bg-green-500" />
              <p className="text-sm font-semibold text-slate-800">
                Project Started
              </p>
              <p className="mt-1 text-sm text-slate-500">
                November 05, 2026
              </p>
              <span className="mt-2 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                Started
              </span>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-1 h-4 w-4 rounded-full border-4 border-blue-100 bg-blue-600" />
              <p className="text-sm font-semibold text-slate-800">
                Current Project Status
              </p>
              <p className="mt-1 text-sm text-slate-500">
                46% construction work completed
              </p>
              <span className="mt-2 inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                In Progress
              </span>
            </div>

            <div className="relative">
              <span className="absolute -left-[35px] top-1 h-4 w-4 rounded-full border-4 border-orange-100 bg-orange-500" />
              <p className="text-sm font-semibold text-slate-800">
                Estimated Completion
              </p>
              <p className="mt-1 text-sm text-slate-500">
                January 30, 2027
              </p>
              <span className="mt-2 inline-block rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
                Upcoming
              </span>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default SiteProgress;
