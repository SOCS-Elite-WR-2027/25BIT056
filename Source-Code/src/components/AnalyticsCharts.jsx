import { useState } from 'react'

const CHART_COLORS = ['#2563eb', '#10b981', '#0ea5e9', '#14b8a6', '#f59e0b']

export default function AnalyticsCharts({ initiatives, onSelectInitiative }) {
  const [hoveredCat, setHoveredCat] = useState(null)
  const [hoveredInit, setHoveredInit] = useState(null)

  // 1. Category-wise distribution
  const catMap = {}
  initiatives.forEach((i) => {
    const key = i.category || 'Other'
    catMap[key] = (catMap[key] || 0) + 1
  })
  const categories = Object.entries(catMap).map(([name, count], idx) => ({
    name,
    count,
    color: CHART_COLORS[idx % CHART_COLORS.length],
  }))
  const total = initiatives.length || 1

  // Build SVG donut slices
  const radius = 56
  const circumference = 2 * Math.PI * radius
  let cumulative = 0
  const slices = categories.map((cat) => {
    const fraction = cat.count / total
    const dash = fraction * circumference
    const offset = -cumulative * circumference
    cumulative += fraction
    return { ...cat, dash, offset, pct: Math.round(fraction * 100) }
  })

  // 2. Location-wise statistics
  const locMap = {}
  initiatives.forEach((i) => {
    const loc = i.location?.trim() || 'Unspecified'
    if (!locMap[loc]) locMap[loc] = { name: loc, count: 0, progressSum: 0, volunteers: 0 }
    locMap[loc].count += 1
    locMap[loc].progressSum += Number(i.progress) || 0
    locMap[loc].volunteers += Number(i.volunteers_count) || 0
  })
  const locations = Object.values(locMap)
    .map((l) => ({
      ...l,
      avgProgress: Math.round(l.progressSum / l.count),
    }))
    .sort((a, b) => b.count - a.count || b.avgProgress - a.avgProgress)
  const maxLocCount = Math.max(1, ...locations.map((l) => l.count))

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Initiative Progress Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Initiative Progress</h3>
              <p className="text-xs text-slate-500">Hover or click a bar to inspect details</p>
            </div>
            {hoveredInit && (
              <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                {hoveredInit.title}: {hoveredInit.progress}%
              </span>
            )}
          </div>

          <div className="mt-5 flex h-56 items-end gap-3 sm:gap-4 border-b border-slate-200 pb-2 px-1">
            {initiatives.map((init) => {
              const isHovered = hoveredInit?.id === init.id
              return (
                <button
                  key={init.id}
                  type="button"
                  onMouseEnter={() => setHoveredInit(init)}
                  onMouseLeave={() => setHoveredInit(null)}
                  onClick={() => onSelectInitiative?.(init.id)}
                  className="group flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
                >
                  <span className="mb-1.5 text-[11px] font-bold text-slate-700 opacity-80 group-hover:text-brand-700 group-hover:opacity-100">
                    {init.progress}%
                  </span>
                  <div
                    className={`w-full max-w-[52px] rounded-t-xl transition-all duration-300 ${
                      init.progress === 100
                        ? 'bg-emerald-500 group-hover:bg-emerald-600'
                        : 'bg-gradient-to-t from-brand-600 to-sky-400 group-hover:from-brand-700'
                    } ${isHovered ? 'scale-x-105 shadow-md' : ''}`}
                    style={{ height: `${Math.max(8, init.progress)}%` }}
                  />
                </button>
              )
            })}
          </div>
          <div className="mt-2 flex gap-3 sm:gap-4 px-1">
            {initiatives.map((init) => (
              <p
                key={init.id}
                className="flex-1 truncate text-center text-[11px] font-medium text-slate-500"
                title={init.title}
              >
                {init.title.split(' ').slice(0, 2).join(' ')}
              </p>
            ))}
          </div>
        </div>

        {/* Category-Wise Donut Chart */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-slate-900">Category Distribution</h3>
          <p className="text-xs text-slate-500">Hover legend or slices to highlight</p>

          <div className="mt-4 flex flex-col items-center">
            <div className="relative h-40 w-40">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="18"
                />
                {slices.map((s) => (
                  <circle
                    key={s.name}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={hoveredCat === s.name ? '22' : '18'}
                    strokeDasharray={`${s.dash} ${circumference}`}
                    strokeDashoffset={s.offset}
                    className="cursor-pointer transition-all duration-200"
                    onMouseEnter={() => setHoveredCat(s.name)}
                    onMouseLeave={() => setHoveredCat(null)}
                  />
                ))}
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-slate-900">
                  {hoveredCat
                    ? slices.find((s) => s.name === hoveredCat)?.count ?? 0
                    : initiatives.length}
                </span>
                <span className="text-[11px] font-medium text-slate-500">
                  {hoveredCat || 'Total'}
                </span>
              </div>
            </div>

            <div className="mt-4 w-full space-y-1.5">
              {slices.map((s) => (
                <div
                  key={s.name}
                  onMouseEnter={() => setHoveredCat(s.name)}
                  onMouseLeave={() => setHoveredCat(null)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs transition ${
                    hoveredCat === s.name ? 'bg-slate-100' : 'hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2 font-medium text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {s.count} ({s.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Location-Wise Statistics */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900">Location-Wise Statistics</h3>
            <p className="text-xs text-slate-500">
              Initiatives, volunteers, and average completion by neighborhood
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {locations.map((loc) => (
            <div key={loc.name} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-800">{loc.name}</span>
                <span className="text-slate-500">
                  {loc.count} {loc.count === 1 ? 'initiative' : 'initiatives'} • {loc.volunteers}{' '}
                  volunteers • <strong className="text-emerald-700">{loc.avgProgress}% avg</strong>
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100" title="Initiative volume">
                  <div
                    className="h-full rounded-full bg-brand-600 transition-all duration-300"
                    style={{ width: `${(loc.count / maxLocCount) * 100}%` }}
                  />
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100" title="Average progress">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${loc.avgProgress}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-brand-600" /> Initiative Count
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Average Completion %
          </span>
        </div>
      </div>
    </div>
  )
}
