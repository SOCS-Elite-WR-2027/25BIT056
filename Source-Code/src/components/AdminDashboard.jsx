import {
  Users,
  FolderKanban,
  Activity,
  CheckCircle2,
  Clock,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react'
import { ROLE_META } from '../lib/roles'

const SAMPLE_USERS = [
  { id: 'u-1', name: 'Maya Lin', email: 'maya@progressa.org', role: 'admin', community: 'Riverwalk District' },
  { id: 'u-2', name: 'Devon Brooks', email: 'devon@progressa.org', role: 'coordinator', community: 'Central Library' },
  { id: 'u-3', name: 'Dr. Priya Nair', email: 'priya@progressa.org', role: 'coordinator', community: 'Westwood Commons' },
  { id: 'u-4', name: 'Carlos Mendez', email: 'carlos@progressa.org', role: 'member', community: 'North Market' },
  { id: 'u-5', name: 'Hannah Okafor', email: 'hannah@progressa.org', role: 'member', community: 'Maple Street' },
]

export default function AdminDashboard({ initiatives, onSelectInitiative }) {
  const totalInitiatives = initiatives.length
  const activeInitiatives = initiatives.filter((i) => i.status === 'Active').length
  const completedInitiatives = initiatives.filter((i) => i.status === 'Completed').length

  const pendingTasks = initiatives.flatMap((init) =>
    (init.milestones || [])
      .filter((m) => !m.completed)
      .map((m) => ({
        ...m,
        initiativeId: init.id,
        initiativeTitle: init.title,
        leadName: init.lead_name,
      }))
  )

  const totalVolunteers = initiatives.reduce(
    (sum, i) => sum + (Number(i.volunteers_count) || 0),
    0
  )
  const totalUsers = totalVolunteers + SAMPLE_USERS.length

  const kpis = [
    {
      label: 'Total Users',
      value: totalUsers,
      sub: `${SAMPLE_USERS.length} core leads & ${totalVolunteers} volunteers`,
      icon: Users,
      tone: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Total Initiatives',
      value: totalInitiatives,
      sub: 'Across all categories',
      icon: FolderKanban,
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Active Initiatives',
      value: activeInitiatives,
      sub: 'Currently in progress',
      icon: Activity,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Completed Initiatives',
      value: completedInitiatives,
      sub: totalInitiatives
        ? `${Math.round((completedInitiatives / totalInitiatives) * 100)}% completion rate`
        : 'No initiatives yet',
      icon: CheckCircle2,
      tone: 'bg-teal-50 text-teal-600',
    },
    {
      label: 'Pending Tasks',
      value: pendingTasks.length,
      sub: 'Open milestones awaiting completion',
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5 rounded-2xl border border-brand-200/70 bg-brand-50 px-4 py-3 text-sm text-brand-800">
        <ShieldCheck className="h-5 w-5 shrink-0 text-brand-600" />
        <span>
          <strong>Admin Overview:</strong> Monitor community users, initiative health, and pending
          milestones across Progressa.
        </span>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {kpis.map(({ label, value, sub, icon: Icon, tone }) => (
          <div
            key={label}
            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-start justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {label}
              </p>
              <div className={`rounded-xl p-2 ${tone}`}>
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
            <p className="mt-1 text-xs text-slate-500">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pending Tasks */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">
              Pending Tasks ({pendingTasks.length})
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
              <AlertCircle className="h-3.5 w-3.5" />
              Action needed
            </span>
          </div>

          <ul className="mt-3 divide-y divide-slate-100">
            {pendingTasks.slice(0, 6).map((task) => (
              <li
                key={task.id}
                onClick={() => onSelectInitiative?.(task.initiativeId)}
                className="flex cursor-pointer items-center justify-between gap-3 py-3 transition hover:bg-slate-50 px-2 rounded-lg"
              >
                <div>
                  <p className="text-sm font-medium text-slate-800">{task.title}</p>
                  <p className="text-xs text-slate-500">
                    {task.initiativeTitle} • Lead: {task.leadName}
                  </p>
                </div>
                {task.due_date && (
                  <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600">
                    {task.due_date}
                  </span>
                )}
              </li>
            ))}
            {pendingTasks.length === 0 && (
              <li className="py-8 text-center text-sm text-slate-400">
                All milestones are completed!
              </li>
            )}
          </ul>
        </div>

        {/* Users & Roles Table */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-base font-bold text-slate-900">Users &amp; Roles</h3>
            <p className="text-xs text-slate-500">Registered leads and coordinators</p>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-500">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Community</th>
                  <th className="py-2">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_USERS.map((u) => {
                  const meta = ROLE_META[u.role] || ROLE_META.member
                  return (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-900">{u.name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs text-slate-600">{u.community}</td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${meta.badge}`}
                        >
                          {meta.label}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
