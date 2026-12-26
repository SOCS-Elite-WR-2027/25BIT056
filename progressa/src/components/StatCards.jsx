import { FolderKanban, CheckCircle2, Users, TrendingUp } from 'lucide-react'

export default function StatCards({ initiatives }) {
  const total = initiatives.length
  const active = initiatives.filter((i) => i.status === 'Active').length
  const completed = initiatives.filter((i) => i.status === 'Completed').length
  const volunteers = initiatives.reduce((sum, i) => sum + (Number(i.volunteers_count) || 0), 0)
  const avgProgress = total
    ? Math.round(initiatives.reduce((sum, i) => sum + (Number(i.progress) || 0), 0) / total)
    : 0

  const cards = [
    {
      label: 'Total Initiatives',
      value: total,
      sub: `${active} currently active`,
      icon: FolderKanban,
      tone: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Average Progress',
      value: `${avgProgress}%`,
      sub: 'Across all projects',
      icon: TrendingUp,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Completed',
      value: completed,
      sub: total ? `${Math.round((completed / total) * 100)}% completion rate` : 'No data yet',
      icon: CheckCircle2,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Active Volunteers',
      value: volunteers,
      sub: 'Community contributors',
      icon: Users,
      tone: 'bg-amber-50 text-amber-600',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ label, value, sub, icon: Icon, tone }) => (
        <div
          key={label}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
              <p className="mt-1 text-xs text-slate-500">{sub}</p>
            </div>
            <div className={`rounded-xl p-2.5 ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
