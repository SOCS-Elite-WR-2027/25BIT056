import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell,
  UserPlus,
  TrendingUp,
  Clock,
  CheckCircle2,
  CheckCheck,
} from 'lucide-react'

const READ_KEY = 'progressa_read_notifications_v1'

const TYPE_META = {
  assignment: {
    label: 'New Assignment',
    icon: UserPlus,
    tone: 'bg-brand-50 text-brand-600',
  },
  progress: {
    label: 'Progress Update',
    icon: TrendingUp,
    tone: 'bg-sky-50 text-sky-600',
  },
  deadline: {
    label: 'Approaching Deadline',
    icon: Clock,
    tone: 'bg-amber-50 text-amber-600',
  },
  completed: {
    label: 'Task Completed',
    icon: CheckCircle2,
    tone: 'bg-emerald-50 text-emerald-600',
  },
}

function loadReadIds() {
  try {
    const raw = localStorage.getItem(READ_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export default function NotificationBell({ initiatives = [], updates = [], onSelectInitiative }) {
  const [open, setOpen] = useState(false)
  const [readIds, setReadIds] = useState(loadReadIds)
  const [filter, setFilter] = useState('all')
  const panelRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const notifications = useMemo(() => {
    const items = []
    const now = new Date()

    // 1. Progress updates from recent updates feed
    updates.slice(0, 6).forEach((u) => {
      items.push({
        id: `upd-${u.id}`,
        type: 'progress',
        title: `Update: ${u.initiative_title || 'Initiative'}`,
        message: `${u.author_name}: ${u.message}`,
        time: u.created_at ? new Date(u.created_at).toLocaleDateString() : 'Recent',
        initiativeId: u.initiative_id,
      })
    })

    // 2. Approaching deadlines & completed tasks & assignments from initiatives
    initiatives.forEach((init) => {
      if (init.target_date && init.status !== 'Completed') {
        const diffDays = Math.ceil((new Date(init.target_date) - now) / (1000 * 60 * 60 * 24))
        if (diffDays <= 60) {
          items.push({
            id: `deadline-${init.id}`,
            type: 'deadline',
            title: `Approaching Deadline: ${init.title}`,
            message:
              diffDays < 0
                ? `Deadline was ${init.target_date}. Review status.`
                : `Due in ${diffDays} day${diffDays === 1 ? '' : 's'} (${init.target_date}).`,
            time: init.target_date,
            initiativeId: init.id,
          })
        }
      }

      if (init.lead_name) {
        items.push({
          id: `assign-${init.id}`,
          type: 'assignment',
          title: `Assigned: ${init.title}`,
          message: `Coordinator ${init.lead_name} is leading this initiative in ${init.location || 'the community'}.`,
          time: init.start_date || 'Active',
          initiativeId: init.id,
        })
      }

      ;(init.milestones || []).forEach((m) => {
        if (m.completed) {
          items.push({
            id: `done-${m.id}`,
            type: 'completed',
            title: `Task Completed`,
            message: `"${m.title}" in ${init.title} is marked complete.`,
            time: m.due_date || 'Done',
            initiativeId: init.id,
          })
        }
      })
    })

    return items
  }, [initiatives, updates])

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length
  const filtered =
    filter === 'all' ? notifications : notifications.filter((n) => n.type === filter)

  const saveRead = (next) => {
    setReadIds(next)
    try {
      localStorage.setItem(READ_KEY, JSON.stringify(next))
    } catch {
      // ignore storage errors
    }
  }

  const markAsRead = (id) => {
    if (!readIds.includes(id)) saveRead([...readIds, id])
  }

  const markAllRead = () => {
    saveRead(notifications.map((n) => n.id))
  }

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        aria-label="Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[90vw] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-96 z-50">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notifications</h3>
              <p className="text-[11px] text-slate-500">
                {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-brand-600 hover:bg-brand-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </button>
            )}
          </div>

          <div className="flex gap-1 overflow-x-auto border-b border-slate-100 px-3 py-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'assignment', label: 'Assignments' },
              { id: 'progress', label: 'Updates' },
              { id: 'deadline', label: 'Deadlines' },
              { id: 'completed', label: 'Done' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  filter === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <ul className="max-h-96 divide-y divide-slate-100 overflow-y-auto">
            {filtered.map((n) => {
              const meta = TYPE_META[n.type] || TYPE_META.progress
              const Icon = meta.icon
              const isRead = readIds.includes(n.id)
              return (
                <li
                  key={n.id}
                  onClick={() => {
                    markAsRead(n.id)
                    if (n.initiativeId) {
                      onSelectInitiative?.(n.initiativeId)
                      setOpen(false)
                    }
                  }}
                  className={`flex cursor-pointer gap-3 px-4 py-3 transition hover:bg-slate-50 ${
                    isRead ? 'opacity-70' : 'bg-brand-50/30'
                  }`}
                >
                  <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${meta.tone}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-xs font-bold text-slate-900">{n.title}</p>
                      {!isRead && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-brand-600" />
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-slate-600">{n.message}</p>
                    <p className="mt-1 text-[10px] font-medium text-slate-400">
                      {meta.label} • {n.time}
                    </p>
                  </div>
                </li>
              )
            })}
            {filtered.length === 0 && (
              <li className="px-4 py-8 text-center text-xs text-slate-400">
                No notifications in this category.
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  )
}
