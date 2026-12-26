import { useMemo, useState } from 'react'
import {
  FileBarChart2,
  Download,
  CheckCircle2,
  Activity,
  AlertTriangle,
  Calendar,
} from 'lucide-react'
import { CATEGORIES } from '../lib/seedData'

export default function ReportsPage({ initiatives = [], onSelectInitiative }) {
  const [activeReport, setActiveReport] = useState('all')
  const today = new Date().toISOString().slice(0, 10)

  const completed = useMemo(
    () => initiatives.filter((i) => i.status === 'Completed' || Number(i.progress) === 100),
    [initiatives]
  )
  const ongoing = useMemo(
    () =>
      initiatives.filter(
        (i) => i.status !== 'Completed' && Number(i.progress) < 100
      ),
    [initiatives]
  )
  const overdue = useMemo(
    () =>
      initiatives.filter(
        (i) =>
          i.target_date &&
          i.target_date < today &&
          i.status !== 'Completed' &&
          Number(i.progress) < 100
      ),
    [initiatives, today]
  )

  const categoryPerformance = useMemo(() => {
    return CATEGORIES.map((cat) => {
      const items = initiatives.filter((i) => i.category === cat)
      const count = items.length
      const done = items.filter((i) => i.status === 'Completed').length
      const avgProgress = count
        ? Math.round(items.reduce((s, i) => s + (Number(i.progress) || 0), 0) / count)
        : 0
      const volunteers = items.reduce((s, i) => s + (Number(i.volunteers_count) || 0), 0)
      const allocated = items.reduce((s, i) => s + (Number(i.budget_allocated) || 0), 0)
      const spent = items.reduce((s, i) => s + (Number(i.budget_spent) || 0), 0)
      return { cat, count, done, avgProgress, volunteers, allocated, spent }
    })
  }, [initiatives])

  const displayedList =
    activeReport === 'completed'
      ? completed
      : activeReport === 'ongoing'
        ? ongoing
        : activeReport === 'overdue'
          ? overdue
          : initiatives

  const handleExportCSV = () => {
    const headers = [
      'Title',
      'Category',
      'Status',
      'Priority',
      'Coordinator',
      'Location',
      'Start Date',
      'Deadline',
      'Progress (%)',
      'Volunteers',
      'Budget Allocated',
      'Budget Spent',
    ]
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
    const rows = displayedList.map((i) =>
      [
        i.title,
        i.category,
        i.status,
        i.priority,
        i.lead_name,
        i.location,
        i.start_date || '',
        i.target_date || '',
        i.progress ?? 0,
        i.volunteers_count ?? 0,
        i.budget_allocated ?? 0,
        i.budget_spent ?? 0,
      ]
        .map(escape)
        .join(',')
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `progressa-report-${activeReport}-${today}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header & Export */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
            <FileBarChart2 className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Initiative Reports</h3>
            <p className="text-xs text-slate-500">
              Completed, ongoing, overdue projects, and category-wise performance.
            </p>
          </div>
        </div>
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Download className="h-4 w-4" />
          Export CSV ({displayedList.length})
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          onClick={() => setActiveReport(activeReport === 'completed' ? 'all' : 'completed')}
          className={`flex items-center justify-between rounded-2xl border p-5 text-left shadow-sm transition ${
            activeReport === 'completed'
              ? 'border-emerald-500 bg-emerald-50/40'
              : 'border-slate-200/80 bg-white hover:border-emerald-300'
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Initiatives
            </p>
            <p className="mt-1.5 text-3xl font-bold text-emerald-700">{completed.length}</p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </button>

        <button
          onClick={() => setActiveReport(activeReport === 'ongoing' ? 'all' : 'ongoing')}
          className={`flex items-center justify-between rounded-2xl border p-5 text-left shadow-sm transition ${
            activeReport === 'ongoing'
              ? 'border-brand-500 bg-brand-50/40'
              : 'border-slate-200/80 bg-white hover:border-brand-300'
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ongoing Initiatives
            </p>
            <p className="mt-1.5 text-3xl font-bold text-brand-700">{ongoing.length}</p>
          </div>
          <div className="rounded-xl bg-brand-50 p-3 text-brand-600">
            <Activity className="h-5 w-5" />
          </div>
        </button>

        <button
          onClick={() => setActiveReport(activeReport === 'overdue' ? 'all' : 'overdue')}
          className={`flex items-center justify-between rounded-2xl border p-5 text-left shadow-sm transition ${
            activeReport === 'overdue'
              ? 'border-rose-500 bg-rose-50/40'
              : 'border-slate-200/80 bg-white hover:border-rose-300'
          }`}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Overdue Projects
            </p>
            <p className="mt-1.5 text-3xl font-bold text-rose-600">{overdue.length}</p>
          </div>
          <div className="rounded-xl bg-rose-50 p-3 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </button>
      </div>

      {/* Category-Wise Performance */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h4 className="text-base font-bold text-slate-900">Category-Wise Performance</h4>
          <p className="text-xs text-slate-500">Completion rate, volunteers, and budget usage</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Initiatives</th>
                <th className="px-5 py-3">Completed</th>
                <th className="px-5 py-3">Avg Progress</th>
                <th className="px-5 py-3">Volunteers</th>
                <th className="px-5 py-3">Budget (Spent / Alloc)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categoryPerformance.map((row) => (
                <tr key={row.cat} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{row.cat}</td>
                  <td className="px-5 py-3.5 text-slate-600">{row.count}</td>
                  <td className="px-5 py-3.5 font-medium text-emerald-700">{row.done}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-600 to-emerald-500"
                          style={{ width: `${row.avgProgress}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold text-slate-700">
                        {row.avgProgress}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{row.volunteers}</td>
                  <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                    ${row.spent.toLocaleString()} / ${row.allocated.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filtered Projects List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h4 className="text-base font-bold text-slate-900 capitalize">
            {activeReport === 'all' ? 'All Projects' : `${activeReport} Projects`} ({displayedList.length})
          </h4>
          {activeReport !== 'all' && (
            <button
              onClick={() => setActiveReport('all')}
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              Show all
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3">Initiative</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Progress</th>
                <th className="px-5 py-3">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedList.map((i) => (
                <tr
                  key={i.id}
                  onClick={() => onSelectInitiative?.(i.id)}
                  className="cursor-pointer hover:bg-brand-50/40"
                >
                  <td className="px-5 py-3.5 font-semibold text-slate-900">{i.title}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{i.category}</td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-slate-700">{i.status}</td>
                  <td className="px-5 py-3.5 text-xs font-bold text-brand-700">{i.progress}%</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {i.target_date || 'Flexible'}
                    </span>
                  </td>
                </tr>
              ))}
              {displayedList.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-xs text-slate-400">
                    No projects in this report category.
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
