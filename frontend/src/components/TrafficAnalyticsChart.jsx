import { useState } from 'react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

function formatAxisDate(dateStr) {
  if (!dateStr) return ''
  const parts = String(dateStr).split('-')
  if (parts.length !== 3) return dateStr
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

const SERIES = [
  { key: 'visits', label: 'Visits', color: '#10B981', dot: 'bg-emerald-400' },
  { key: 'searches', label: 'Searches', color: '#F59E0B', dot: 'bg-amber-400' },
  { key: 'downloads', label: 'Downloads', color: '#FF0033', dot: 'bg-[#FF0033]' },
]

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null

  return (
    <div className="rounded-xl border border-white/15 bg-zinc-950/95 px-4 py-3 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-xl">
      <p className="mb-2 border-b border-white/10 pb-1.5 font-mono text-xs font-semibold text-zinc-300">
        {label}
      </p>
      <div className="space-y-1.5">
        {payload.map((entry) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-6 text-xs">
            <span className="inline-flex items-center gap-2 text-zinc-400">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-mono font-semibold text-white tabular-nums">
              {Number(entry.value || 0).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function TrafficAnalyticsChart({ daily = [] }) {
  const [chartMode, setChartMode] = useState('area')
  const [hiddenSeries, setHiddenSeries] = useState({})

  const chartData = daily.map((day) => ({
    ...day,
    shortDate: formatAxisDate(day.date),
  }))

  function toggleSeries(key) {
    setHiddenSeries((current) => {
      const next = { ...current, [key]: !current[key] }
      const visibleCount = SERIES.filter((s) => !next[s.key]).length
      return visibleCount === 0 ? current : next
    })
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-[0_14px_40px_rgba(0,0,0,0.3)] backdrop-blur-md sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest text-rose-400 uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF0033]" />
            Performance Trends
          </span>
          <h3 className="font-display mt-1 text-lg font-bold tracking-tight text-white">
            Traffic &amp; Downloads Analytics
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">
            Visits, searches, and thumbnail downloads over the last 7 recorded days.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Interactive Legend Pills */}
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Toggle chart series">
            {SERIES.map((item) => {
              const isHidden = Boolean(hiddenSeries[item.key])
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => toggleSeries(item.key)}
                  aria-pressed={!isHidden}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    isHidden
                      ? 'border-white/5 bg-white/[0.02] text-zinc-500 opacity-60'
                      : 'border-white/10 bg-white/[0.05] text-zinc-200 hover:border-white/20'
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>

          {/* Area / Bar Mode Switcher */}
          <div className="inline-flex rounded-xl border border-white/10 bg-zinc-950/70 p-0.5">
            <button
              type="button"
              onClick={() => setChartMode('area')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                chartMode === 'area'
                  ? 'bg-[#FF0033] text-white shadow-sm shadow-[#FF0033]/30'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Area
            </button>
            <button
              type="button"
              onClick={() => setChartMode('bar')}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition ${
                chartMode === 'bar'
                  ? 'bg-[#FF0033] text-white shadow-sm shadow-[#FF0033]/30'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Bar
            </button>
          </div>
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="mt-6 flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-zinc-950/40 px-4 text-center">
          <p className="text-sm font-medium text-zinc-300">No traffic data recorded yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            Daily visits, searches, and download trends will plot automatically as activity arrives.
          </p>
        </div>
      ) : (
        <div className="mt-6 h-72 w-full min-w-0 sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'area' ? (
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradSearches" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradDownloads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF0033" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#FF0033" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="shortDate"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#71717a', fontSize: 12 }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ stroke: 'rgba(255,255,255,0.16)', strokeWidth: 1, strokeDasharray: '3 3' }}
                />
                {!hiddenSeries.visits && (
                  <Area
                    type="monotone"
                    dataKey="visits"
                    name="Visits"
                    stroke="#10B981"
                    strokeWidth={2.2}
                    fill="url(#gradVisits)"
                    activeDot={{ r: 5, fill: '#10B981', stroke: '#09090B', strokeWidth: 2 }}
                  />
                )}
                {!hiddenSeries.searches && (
                  <Area
                    type="monotone"
                    dataKey="searches"
                    name="Searches"
                    stroke="#F59E0B"
                    strokeWidth={2.2}
                    fill="url(#gradSearches)"
                    activeDot={{ r: 5, fill: '#F59E0B', stroke: '#09090B', strokeWidth: 2 }}
                  />
                )}
                {!hiddenSeries.downloads && (
                  <Area
                    type="monotone"
                    dataKey="downloads"
                    name="Downloads"
                    stroke="#FF0033"
                    strokeWidth={2.5}
                    fill="url(#gradDownloads)"
                    activeDot={{ r: 5.5, fill: '#FF0033', stroke: '#09090B', strokeWidth: 2 }}
                  />
                )}
              </AreaChart>
            ) : (
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="barVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#059669" stopOpacity={0.55} />
                  </linearGradient>
                  <linearGradient id="barSearches" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.95} />
                    <stop offset="100%" stopColor="#D97706" stopOpacity={0.55} />
                  </linearGradient>
                  <linearGradient id="barDownloads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF0033" stopOpacity={0.98} />
                    <stop offset="100%" stopColor="#BE123C" stopOpacity={0.65} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="4 4"
                  vertical={false}
                />
                <XAxis
                  dataKey="shortDate"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a1a1aa', fontSize: 12 }}
                  dy={8}
                />
                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#71717a', fontSize: 12 }}
                />
                <Tooltip
                  content={<CustomTooltip />}
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                />
                {!hiddenSeries.visits && (
                  <Bar
                    dataKey="visits"
                    name="Visits"
                    fill="url(#barVisits)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                )}
                {!hiddenSeries.searches && (
                  <Bar
                    dataKey="searches"
                    name="Searches"
                    fill="url(#barSearches)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                )}
                {!hiddenSeries.downloads && (
                  <Bar
                    dataKey="downloads"
                    name="Downloads"
                    fill="url(#barDownloads)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={24}
                  />
                )}
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </div>
  )
}
