import {
  FolderKanban,
  Clock,
  MessageSquare,
  Activity,
  CheckCircle2,
  ArrowRight,
  Calendar,
} from 'lucide-react'
import { useAuth } from '../lib/authContext'

export default function MemberDashboard({ initiatives, updates, onSelectInitiative }) {
  const { user } = useAuth()
  const memberName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Community Member'

  const assignedInitiatives = initiatives.filter((i) => i.status === 'Active' || i.status === 'Planned')

  const upcomingTasks = assignedInitiatives
    .flatMap((init) =>
      (init.milestones || [])
        .filter((m) => !m.completed)
        .map((m) => ({
          ...m,
          initiativeId: init.id,
          initiativeTitle: init.title,
        }))
    )
    .sort((a, b) => (a.due_date || '9999').localeCompare(b.due_date || '9999'))

  const personalActivity = [
    {
      id: 'pa-1',
      action: 'Joined initiative',
      target: assignedInitiatives[0]?.title || 'Urban Canopy Tree Planting',
      time: '2 hours ago',
    },
    {
      id: 'pa-2',
      action: 'Viewed milestone progress',
      target: assignedInitiatives[1]?.title || 'After-School Coding Mentorship',
      time: 'Yesterday',
    },
    {
      id: 'pa-3',
      action: 'Updated community profile',
      target: memberName,
      time: '3 days ago',
    },
  ]

  const stats = [
    {
      label: 'Assigned Initiatives',
      value: assignedInitiatives.length,
      icon: FolderKanban,
      tone: 'bg-brand-50 text-brand-600',
    },
    {
      label: 'Upcoming Tasks',
      value: upcomingTasks.length,
      icon: Clock,
      tone: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Recent Updates',
      value: updates.length,
      icon: MessageSquare,
      tone: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Personal Activity',
      value: personalActivity.length,
      icon: Activity,
      tone: 'bg-sky-50 text-sky-600',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-emerald-500 p-6 text-white shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-100">
          Member Dashboard
        </p>
        <h3 className="mt-1 text-2xl font-bold">Welcome back, {memberName}!</h3>
        <p className="mt-1.5 text-sm text-blue-50">
          Track your assigned initiatives, upcoming milestones, and latest community updates.
        </p>
      </div>

      {/* Stat Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
              <p className="mt-1.5 text-2xl font-bold text-slate-900">{value}</p>
            </div>
            <div className={`rounded-xl p-2.5 ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Assigned Initiatives */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h4 className="text-base font-bold text-slate-900">Assigned Initiatives</h4>
            <span className="text-xs text-slate-500">{assignedInitiatives.length} active</span>
          </div>
          <div className="mt-4 space-y-3">
            {assignedInitiatives.map((init) => (
              <div
                key={init.id}
                onClick={() => onSelectInitiative?.(init.id)}
                className="group cursor-pointer rounded-xl border border-slate-200/80 p-4 transition hover:border-brand-300 hover:bg-slate-50/70"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-flex rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700">
                      {init.category}
                    </span>
                    <h5 className="mt-1.5 text-sm font-bold text-slate-900 group-hover:text-brand-700">
                      {init.title}
                    </h5>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Lead: {init.lead_name} • {init.location || 'Community-wide'}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-600" />
                </div>
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-500">Progress</span>
                    <span className="font-semibold text-slate-900">{init.progress}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-600 to-emerald-500"
                      style={{ width: `${init.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="border-b border-slate-100 pb-3">
            <h4 className="text-base font-bold text-slate-900">Upcoming Tasks</h4>
            <p className="text-xs text-slate-500">Sorted by target date</p>
          </div>
          <ul className="mt-3 space-y-2.5">
            {upcomingTasks.slice(0, 5).map((task) => (
              <li
                key={task.id}
                onClick={() => onSelectInitiative?.(task.initiativeId)}
                className="cursor-pointer rounded-xl bg-slate-50 p-3 transition hover:bg-brand-50/50"
              >
                <p className="text-sm font-medium text-slate-800">{task.title}</p>
                <p className="mt-0.5 text-xs text-slate-500">{task.initiativeTitle}</p>
                {task.due_date && (
                  <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                    <Calendar className="h-3 w-3" />
                    Due {task.due_date}
                  </p>
                )}
              </li>
            ))}
            {upcomingTasks.length === 0 && (
              <li className="py-6 text-center text-xs text-slate-400">No upcoming tasks.</li>
            )}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Updates */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h4 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            Recent Updates
          </h4>
          <div className="mt-4 space-y-4">
            {updates.slice(0, 4).map((u) => (
              <div key={u.id} className="border-l-2 border-emerald-500 pl-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">{u.author_name}</span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(u.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-[11px] font-medium text-brand-600">{u.initiative_title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{u.message}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Personal Activity */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h4 className="border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
            Personal Activity
          </h4>
          <ul className="mt-4 space-y-3">
            {personalActivity.map((item) => (
              <li key={item.id} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <p className="text-sm text-slate-800">
                    {item.action}: <span className="font-semibold">{item.target}</span>
                  </p>
                  <p className="text-xs text-slate-400">{item.time}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
