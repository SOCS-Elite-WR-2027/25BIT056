import { useState } from 'react'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Plus,
  Edit3,
  Trash2,
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Target,
  Send,
  History,
  TrendingUp,
} from 'lucide-react'

import { useAuth } from '../lib/authContext'
import { hasPermission } from '../lib/roles'
import ProgressUpdateModal from './ProgressUpdateModal'

const STATUS_STYLES = {
  Active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Planned: 'bg-sky-50 text-sky-700 ring-sky-200',
  Completed: 'bg-brand-50 text-brand-700 ring-brand-200',
  'On Hold': 'bg-amber-50 text-amber-700 ring-amber-200',
}

export default function InitiativeDetailPage({
  initiative,
  updates = [],
  onBack,
  onEdit,
  onDelete,
  onToggleMilestone,
  onAddMilestone,
  onPostUpdate,
  onUpdateProgress,
}) {
  const { user, role } = useAuth()
  const canEdit = hasPermission(role, 'edit_initiative')
  const canDelete = hasPermission(role, 'delete_initiative')

  const [progressModalOpen, setProgressModalOpen] = useState(false)
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDue, setTaskDue] = useState('')
  const [updateMsg, setUpdateMsg] = useState('')
  const [authorName, setAuthorName] = useState('')

  if (!initiative) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
        <p className="text-sm font-medium text-slate-700">Initiative not found.</p>
        <button
          onClick={onBack}
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Initiatives
        </button>
      </div>
    )
  }

  const milestones = initiative.milestones || []
  const completedCount = milestones.filter((m) => m.completed).length
  const allocated = Number(initiative.budget_allocated) || 0
  const spent = Number(initiative.budget_spent) || 0

  const objectives = initiative.objectives?.length
    ? initiative.objectives
    : [
        `Deliver measurable ${initiative.category.toLowerCase()} impact in ${initiative.location || 'the community'}.`,
        `Engage ${initiative.volunteers_count || 10}+ active volunteers and local partners.`,
        'Complete all planned milestones on schedule and within allocated budget.',
      ]

  const teamMembers = [
    { name: initiative.lead_name || 'Assigned Coordinator', role: 'Coordinator' },
    { name: 'Maya Lin', role: 'Volunteer Lead' },
    { name: 'Devon Brooks', role: 'Community Member' },
    { name: 'Hannah Okafor', role: 'Outreach Support' },
  ]

  const history = updates.filter(
    (u) => u.initiative_id === initiative.id || u.initiative_title === initiative.title
  )

  async function handleAddTask(e) {
    e.preventDefault()
    if (!taskTitle.trim()) return
    await onAddMilestone(initiative.id, taskTitle.trim(), taskDue || null)
    setTaskTitle('')
    setTaskDue('')
  }

  async function handleAddUpdate(e) {
    e.preventDefault()
    if (!authorName.trim() || !updateMsg.trim()) return
    await onPostUpdate({
      initiative_id: initiative.id,
      initiative_title: initiative.title,
      author_name: authorName.trim(),
      message: updateMsg.trim(),
    })
    setUpdateMsg('')
  }

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Initiatives
        </button>

        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              onClick={() => setProgressModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
            >
              <TrendingUp className="h-4 w-4" />
              Update Progress
            </button>
          )}
          {canEdit && (
            <button
              onClick={() => onEdit(initiative)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
            >
              <Edit3 className="h-4 w-4" />
              Edit
            </button>
          )}
          {canDelete && (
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          )}
        </div>
      </div>

      {/* Header Summary Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700">
            {initiative.category}
          </span>
          <span
            className={`rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ring-inset ${
              STATUS_STYLES[initiative.status] || STATUS_STYLES.Planned
            }`}
          >
            {initiative.status}
          </span>
          <span className="rounded-full bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-700">
            {initiative.priority} Priority
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{initiative.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {initiative.description}
        </p>

        {/* Meta strip */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3.5 w-3.5" /> Location
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {initiative.location || 'Community-wide'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Calendar className="h-3.5 w-3.5" /> Timeline
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-900 sm:text-sm">
              {initiative.start_date || 'Start TBD'} → {initiative.target_date || 'Flexible'}
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <Users className="h-3.5 w-3.5" /> Volunteers
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {initiative.volunteers_count || 0} active
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="flex items-center gap-1 text-xs text-slate-500">
              <DollarSign className="h-3.5 w-3.5" /> Budget
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              ${spent.toLocaleString()} / ${allocated.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Overall Progress</span>
            <span className="font-bold text-brand-700">{initiative.progress}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-600 to-emerald-500 transition-all duration-300"
              style={{ width: `${initiative.progress}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 Columns: Objectives + Tasks */}
        <div className="space-y-6 lg:col-span-2">
          {/* Objectives */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Target className="h-5 w-5 text-brand-600" />
              Objectives
            </h2>
            <ul className="mt-4 space-y-2.5">
              {objectives.map((obj, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tasks / Milestones */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">
                Tasks &amp; Milestones ({completedCount}/{milestones.length})
              </h2>
            </div>

            <ul className="mt-4 space-y-2">
              {milestones.map((m) => (
                <li
                  key={m.id}
                  onClick={() => onToggleMilestone(initiative.id, m.id, !m.completed)}
                  className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200/80 p-3.5 transition hover:bg-slate-50"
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
                  {m.due_date && (
                    <span className="shrink-0 text-xs font-medium text-slate-400">
                      {m.due_date}
                    </span>
                  )}
                </li>
              ))}
              {milestones.length === 0 && (
                <li className="rounded-xl border border-dashed border-slate-200 p-5 text-center text-xs text-slate-400">
                  No tasks yet. Add one below to start tracking progress.
                </li>
              )}
            </ul>

            <form onSubmit={handleAddTask} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="Add a new task or milestone..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
              <input
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Team Members + Update History */}
        <div className="space-y-6">
          {/* Team Members */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Users className="h-5 w-5 text-emerald-600" />
              Team Members
            </h2>
            <ul className="mt-4 space-y-3">
              {teamMembers.map((member) => {
                const initials = member.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()
                return (
                  <li key={member.name} className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-emerald-500 text-xs font-bold text-white">
                      {initials}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{member.name}</p>
                      <p className="text-xs text-slate-500">{member.role}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Update History */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <History className="h-5 w-5 text-brand-600" />
              Update History
            </h2>

            <div className="mt-4 space-y-4">
              {history.map((u) => (
                <div key={u.id} className="border-l-2 border-brand-500 pl-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900">{u.author_name}</p>
                    <span className="text-[11px] text-slate-400">
                      {new Date(u.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{u.message}</p>
                </div>
              ))}
              {history.length === 0 && (
                <p className="text-xs text-slate-400">No updates posted for this initiative yet.</p>
              )}
            </div>

            <form onSubmit={handleAddUpdate} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
              <input
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
              />
              <textarea
                required
                rows={2}
                value={updateMsg}
                onChange={(e) => setUpdateMsg(e.target.value)}
                placeholder="Post a progress update..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-brand-500 focus:outline-none"
              />
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-700"
              >
                <Send className="h-3.5 w-3.5" />
                Post Update
              </button>
            </form>
          </div>
        </div>
      </div>

      <ProgressUpdateModal
        open={progressModalOpen}
        initiative={initiative}
        onClose={() => setProgressModalOpen(false)}
        onSubmit={async (payload) => {
          await onUpdateProgress?.({
            ...payload,
            authorName:
              user?.user_metadata?.full_name ||
              user?.email?.split('@')[0] ||
              initiative.lead_name ||
              'Coordinator',
          })
        }}
      />
    </div>
  )
}
