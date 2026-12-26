import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Clock,
  Circle,
  Plus,
  User,
  Calendar,
  FolderKanban,
  Trash2,
} from 'lucide-react'
import { useAuth } from '../lib/authContext'
import { hasPermission } from '../lib/roles'

const STORAGE_KEY = 'progressa_tasks_v1'

const MEMBERS = [
  'Maya Lin',
  'Devon Brooks',
  'Dr. Priya Nair',
  'Carlos Mendez',
  'Hannah Okafor',
  'Alex Rivera',
]

const STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  'In Progress': 'bg-sky-50 text-sky-700 ring-sky-200',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
}

const PRIORITY_BADGE = {
  High: 'bg-rose-50 text-rose-700',
  Medium: 'bg-amber-50 text-amber-700',
  Low: 'bg-slate-100 text-slate-600',
}

function loadTasks(initiatives) {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {
    // ignore storage errors
  }
  return [
    {
      id: 't-1',
      title: 'Confirm Saturday volunteer roster',
      initiativeTitle: initiatives[0]?.title || 'Urban Canopy Tree Planting',
      assignee: 'Maya Lin',
      dueDate: '2027-01-12',
      priority: 'High',
      status: 'In Progress',
    },
    {
      id: 't-2',
      title: 'Prepare HTML/CSS starter kits for workshop',
      initiativeTitle: initiatives[1]?.title || 'After-School Coding Mentorship',
      assignee: 'Devon Brooks',
      dueDate: '2027-01-18',
      priority: 'Medium',
      status: 'Pending',
    },
    {
      id: 't-3',
      title: 'Finalize clinic partner memo',
      initiativeTitle: initiatives[2]?.title || 'Mobile Health Screening Drive',
      assignee: 'Dr. Priya Nair',
      dueDate: '2026-12-20',
      priority: 'High',
      status: 'Completed',
    },
    {
      id: 't-4',
      title: 'Coordinate flyer distribution volunteers',
      initiativeTitle: initiatives[2]?.title || 'Mobile Health Screening Drive',
      assignee: 'Hannah Okafor',
      dueDate: '2027-02-05',
      priority: 'Low',
      status: 'Pending',
    },
  ]
}

export default function TaskManagementPage({ initiatives }) {
  const { role } = useAuth()
  const canAssign = hasPermission(role, 'edit_initiative')

  const [tasks, setTasks] = useState(() => loadTasks(initiatives))
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState({
    title: '',
    initiativeTitle: initiatives[0]?.title || '',
    assignee: MEMBERS[0],
    dueDate: '',
    priority: 'Medium',
  })

  const saveTasks = (next) => {
    setTasks(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
  }

  const filtered = useMemo(
    () => (filter === 'All' ? tasks : tasks.filter((t) => t.status === filter)),
    [tasks, filter]
  )

  const counts = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === 'Pending').length,
    inProgress: tasks.filter((t) => t.status === 'In Progress').length,
    completed: tasks.filter((t) => t.status === 'Completed').length,
  }

  function handleAddTask(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    const nextTask = {
      id: `t-${Date.now()}`,
      title: form.title.trim(),
      initiativeTitle: form.initiativeTitle || initiatives[0]?.title || 'General',
      assignee: form.assignee,
      dueDate: form.dueDate || 'Flexible',
      priority: form.priority,
      status: 'Pending',
    }
    saveTasks([nextTask, ...tasks])
    setForm((prev) => ({ ...prev, title: '', dueDate: '' }))
  }

  function handleStatusChange(id, nextStatus) {
    saveTasks(tasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)))
  }

  function handleDelete(id) {
    saveTasks(tasks.filter((t) => t.id !== id))
  }

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Total Tasks', value: counts.total, icon: FolderKanban, tone: 'bg-brand-50 text-brand-600' },
          { label: 'Pending', value: counts.pending, icon: Circle, tone: 'bg-amber-50 text-amber-600' },
          { label: 'In Progress', value: counts.inProgress, icon: Clock, tone: 'bg-sky-50 text-sky-600' },
          { label: 'Completed', value: counts.completed, icon: CheckCircle2, tone: 'bg-emerald-50 text-emerald-600' },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
          >
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
            </div>
            <div className={`rounded-xl p-2.5 ${tone}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        ))}
      </div>

      {/* Assign Task Form (Coordinators & Admins) */}
      {canAssign && (
        <form
          onSubmit={handleAddTask}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm"
        >
          <h3 className="text-base font-bold text-slate-900">Assign New Task</h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Task description..."
              className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none lg:col-span-2"
            />
            <select
              value={form.assignee}
              onChange={(e) => setForm((p) => ({ ...p, assignee: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            >
              {MEMBERS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              Assign Task
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-3">
            <select
              value={form.initiativeTitle}
              onChange={(e) => setForm((p) => ({ ...p, initiativeTitle: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
            >
              {initiatives.map((i) => (
                <option key={i.id} value={i.title}>{i.title}</option>
              ))}
            </select>
            <select
              value={form.priority}
              onChange={(e) => setForm((p) => ({ ...p, priority: e.target.value }))}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-brand-500 focus:outline-none"
            >
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
            </select>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', 'Pending', 'In Progress', 'Completed'].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              filter === tab
                ? 'bg-slate-900 text-white'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tasks List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Task</th>
                <th className="px-5 py-3">Assigned To</th>
                <th className="px-5 py-3">Due Date</th>
                <th className="px-5 py-3">Priority</th>
                <th className="px-5 py-3">Status</th>
                {canAssign && <th className="px-5 py-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((task) => (
                <tr key={task.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{task.title}</p>
                    <p className="text-xs text-slate-500">{task.initiativeTitle}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      {task.assignee}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {task.dueDate}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.Medium}`}>
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset focus:outline-none ${STATUS_BADGE[task.status] || STATUS_BADGE.Pending}`}
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                  {canAssign && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => handleDelete(task.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete task"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-slate-400">
                    No tasks found in this status.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
