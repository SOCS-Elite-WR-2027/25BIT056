import { useEffect, useState } from 'react'
import { X, TrendingUp, Calendar, CheckCircle2 } from 'lucide-react'
import { STATUSES } from '../lib/seedData'

export default function ProgressUpdateModal({ open, initiative, onClose, onSubmit }) {
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Active')
  const [updateDate, setUpdateDate] = useState('')
  const [description, setDescription] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open && initiative) {
      setProgress(Number(initiative.progress) || 0)
      setStatus(initiative.status || 'Active')
      setUpdateDate(new Date().toISOString().slice(0, 10))
      setDescription('')
      setError('')
    }
  }, [open, initiative])

  if (!open || !initiative) return null

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const pct = Number(progress)
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      setError('Progress percentage must be between 0 and 100.')
      return
    }
    if (!description.trim()) {
      setError('Please enter a brief description of this progress update.')
      return
    }
    setSaving(true)
    try {
      await onSubmit({
        initiativeId: initiative.id,
        initiativeTitle: initiative.title,
        progress: pct,
        status: pct === 100 ? 'Completed' : status,
        updateDate,
        description: description.trim(),
      })
      onClose()
    } catch (err) {
      setError(err.message || 'Could not save progress update.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Update Progress</h2>
              <p className="text-xs text-slate-500">{initiative.title}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {/* Percentage Slider + Numeric Input */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">
                Completion Percentage (%)
              </label>
              <span className="text-sm font-bold text-brand-700">{progress}%</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="flex-1 accent-brand-600"
              />
              <input
                type="number"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-20 rounded-xl border border-slate-200 px-2.5 py-1.5 text-center text-sm font-semibold focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Status Indicator & Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Status Indicator
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> Update Date
                </span>
              </label>
              <input
                type="date"
                required
                value={updateDate}
                onChange={(e) => setUpdateDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Update Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize what was accomplished, any blockers, and next steps..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              {saving ? 'Saving...' : 'Save Progress Update'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
