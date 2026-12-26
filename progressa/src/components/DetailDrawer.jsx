import { useState } from 'react'
import {
  X,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Edit3,
  MapPin,
  Calendar,
  Users,
  DollarSign,
} from 'lucide-react'

import { useAuth } from '../lib/authContext'
import { hasPermission } from '../lib/roles'

export default function DetailDrawer({
  initiative,
  onClose,
  onEdit,
  onDelete,
  onToggleMilestone,
  onAddMilestone,
}) {
  const { role } = useAuth()
  const canEdit = hasPermission(role, 'edit_initiative')
  const canDelete = hasPermission(role, 'delete_initiative')
  const [newMilestone, setNewMilestone] = useState('')
  const [newDue, setNewDue] = useState('')

  if (!initiative) return null

  const milestones = initiative.milestones || []
  const allocated = Number(initiative.budget_allocated) || 0
  const spent = Number(initiative.budget_spent) || 0
  const budgetPct = allocated > 0 ? Math.min(100, Math.round((spent / allocated) * 100)) : 0

  async function handleAddMilestone(e) {
    e.preventDefault()
    if (!newMilestone.trim()) return
    await onAddMilestone(initiative.id, newMilestone.trim(), newDue || null)
    setNewMilestone('')
    setNewDue('')
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 p-5">
          <div>
            <span className="inline-flex items-center rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
              {initiative.category} • {initiative.status}
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900">{initiative.title}</h2>
            <p className="mt-0.5 text-sm text-slate-500">Led by {initiative.lead_name}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <p className="text-sm leading-relaxed text-slate-600">{initiative.description}</p>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> Location
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {initiative.location || 'Not set'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="h-3.5 w-3.5" /> Target Date
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {initiative.target_date || 'Flexible'}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Users className="h-3.5 w-3.5" /> Volunteers
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                {initiative.volunteers_count || 0} active
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <DollarSign className="h-3.5 w-3.5" /> Budget Used
              </div>
              <p className="mt-1 text-sm font-medium text-slate-900">
                ${spent.toLocaleString()} / ${allocated.toLocaleString()}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Overall Progress</span>
              <span className="font-bold text-brand-700">{initiative.progress}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-brand-600 transition-all"
                style={{ width: `${initiative.progress}%` }}
              />
            </div>
            {allocated > 0 && (
              <p className="mt-1.5 text-xs text-slate-500">
                {budgetPct}% of allocated budget spent
              </p>
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Milestones ({milestones.filter((m) => m.completed).length}/{milestones.length})
            </h3>
            <ul className="mt-3 space-y-2">
              {milestones.map((m) => (
                <li
                  key={m.id}
                  onClick={() => onToggleMilestone(initiative.id, m.id, !m.completed)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 p-3 transition hover:bg-slate-50"
                >
                  <div className="flex items-center gap-3">
                    {m.completed ? (
                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                    ) : (
                      <Circle className="h-5 w-5 shrink-0 text-slate-300" />
                    )}
                    <span
                      className={`text-sm ${
                        m.completed ? 'text-slate-400 line-through' : 'font-medium text-slate-800'
                      }`}
                    >
                      {m.title}
                    </span>
                  </div>
                  {m.due_date && <span className="text-xs text-slate-400">{m.due_date}</span>}
                </li>
              ))}
              {milestones.length === 0 && (
                <li className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-xs text-slate-400">
                  No milestones yet. Add one below to auto-track progress.
                </li>
              )}
            </ul>

            <form onSubmit={handleAddMilestone} className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                placeholder="Add a milestone..."
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
              <input
                type="date"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add
              </button>
            </form>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-100 p-4">
          {canDelete ? (
            <button
              onClick={() => {
                if (
                  window.confirm(
                    `Are you sure you want to permanently delete "${initiative.title}"? This action cannot be undone.`
                  )
                ) {
                  onDelete(initiative.id)
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          ) : (
            <span className="text-xs text-slate-400">Read-only access</span>
          )}
          {canEdit && (
            <button
              onClick={() => onEdit(initiative)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-500"
            >
              <Edit3 className="h-4 w-4" />
              Edit Initiative
            </button>
          )}
        </div>
      </aside>
    </div>
  )
}
