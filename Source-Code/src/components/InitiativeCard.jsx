import { MapPin, Calendar, Users, ArrowRight } from 'lucide-react'

const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Planned: 'bg-sky-50 text-sky-700 ring-sky-200',
  Completed: 'bg-brand-50 text-brand-700 ring-brand-200',
  'On Hold': 'bg-amber-50 text-amber-700 ring-amber-200',
}

const PRIORITY_DOT = {
  High: 'bg-rose-500',
  Medium: 'bg-amber-500',
  Low: 'bg-slate-400',
}

export default function InitiativeCard({ initiative, onSelect }) {
  const milestones = initiative.milestones || []
  const doneCount = milestones.filter((m) => m.completed).length

  return (
    <div
      onClick={() => onSelect(initiative)}
      className="group flex cursor-pointer flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
          {initiative.category}
        </span>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
            STATUS_STYLES[initiative.status] || STATUS_STYLES.Planned
          }`}
        >
          {initiative.status}
        </span>
      </div>

      <h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-brand-700">
        {initiative.title}
      </h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{initiative.description}</p>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">Progress</span>
          <span className="font-semibold text-slate-900">{initiative.progress}%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              initiative.progress === 100 ? 'bg-emerald-500' : 'bg-brand-600'
            }`}
            style={{ width: `${initiative.progress}%` }}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
        {initiative.location && (
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" />
            {initiative.location}
          </span>
        )}
        <span className="inline-flex items-center gap-1">
          <Users className="h-3.5 w-3.5" />
          {initiative.volunteers_count || 0} volunteers
        </span>
        {initiative.target_date && (
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {initiative.target_date}
          </span>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs">
        <div className="flex items-center gap-2 text-slate-600">
          <span className={`h-2 w-2 rounded-full ${PRIORITY_DOT[initiative.priority] || PRIORITY_DOT.Medium}`} />
          <span>{initiative.priority} priority</span>
          {milestones.length > 0 && (
            <span className="text-slate-400">
              • {doneCount}/{milestones.length} milestones
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 font-medium text-brand-600 group-hover:translate-x-0.5 transition">
          Details
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </div>
  )
}
