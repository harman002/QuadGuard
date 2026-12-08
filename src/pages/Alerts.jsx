
import { BellRing } from 'lucide-react'

function Alerts() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#17233c]">Alerts</h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor construction site alerts and notifications
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <BellRing className="mx-auto mb-3 text-blue-600" size={36} />
        <h2 className="text-lg font-semibold text-gray-800">
          Alerts Center
        </h2>
        <p className="mt-2 text-sm text-gray-500">
          Your construction site alerts will appear here.
        </p>
      </div>
    </div>
  )
}

export default Alerts
