import { MapPin, Calendar } from 'lucide-react'

const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Planned: 'bg-sky-50 text-sky-700 ring-sky-200',
  Completed: 'bg-brand-50 text-brand-700 ring-brand-200',
  'On Hold': 'bg-amber-50 text-amber-700 ring-amber-200',
}

export default function InitiativesTable({ initiatives, onSelect }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-3.5">Initiative Name</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5">Progress</th>
              <th className="px-5 py-3.5">Deadline</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {initiatives.map((item) => (
              <tr
                key={item.id}
                onClick={() => onSelect(item)}
                className="cursor-pointer transition hover:bg-brand-50/40"
              >
                <td className="px-5 py-4">
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {item.category} • Lead: {item.lead_name}
                  </p>
                </td>
                <td className="px-5 py-4 text-slate-600">
                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {item.location || 'Community-wide'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                      STATUS_STYLES[item.status] || STATUS_STYLES.Planned
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          item.progress === 100
                            ? 'bg-emerald-500'
                            : 'bg-gradient-to-r from-brand-600 to-emerald-500'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-700">{item.progress}%</span>
                  </div>
                </td>
                <td className="px-5 py-4 text-xs font-medium text-slate-600 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    {item.target_date || 'Flexible'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
