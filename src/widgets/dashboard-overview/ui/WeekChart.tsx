import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { DailyCompletion } from '@/entities/analytics'

const weekday = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'short' })

export function WeekChart({ days }: { days: DailyCompletion[] }) {
  const data = days.map((d) => ({ ...d, label: weekday(d.date) }))
  return (
    <div className="week-chart">
      <div className="chart-legend">
        <span>
          <i className="dot dot--done" /> Completed
        </span>
        <span>
          <i className="dot dot--created" /> Created
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barGap={3} margin={{ top: 8, right: 4, bottom: 0, left: -24 }}>
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted)', fontSize: 12 }} />
          <Tooltip
            cursor={{ fill: 'var(--sunken)' }}
            contentStyle={{
              background: 'var(--surface)',
              border: '1px solid var(--line)',
              borderRadius: 8,
              fontSize: 13,
              color: 'var(--ink)',
            }}
          />
          <Bar dataKey="completed" name="Completed" fill="var(--status-done)" radius={[3, 3, 0, 0]} maxBarSize={18} />
          <Bar dataKey="created" name="Created" fill="var(--line-strong)" radius={[3, 3, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
