import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { signedPercent } from './dashboardState';

const PORTFOLIO = '#60a5fa';
const BENCHMARK = '#94a3b8';
const GRID = '#1f2b40';
const AXIS = '#8b9ab2';

const shortDate = (value) => new Date(`${value}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const axisPercent = (value) => `${Number.isInteger(value) ? value : Number(value).toFixed(1)}%`;

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const byKey = Object.fromEntries(payload.map((entry) => [entry.dataKey, entry.value]));
  return (
    <div className="dash-tooltip">
      <div className="dash-tooltip__date">{shortDate(label)}</div>
      {byKey.portfolio != null && <div>Your portfolio {signedPercent(byKey.portfolio, 1)}</div>}
      {byKey.benchmark != null && <div>S&amp;P 500 {signedPercent(byKey.benchmark, 1)}</div>}
    </div>
  );
}

// Portfolio (time-weighted) against SPY, both as % change from the start of the range.
export default function PerformanceChart({ rows, height = 240, compact = false, label }) {
  return (
    <div className="dash-chart" style={{ height }} role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis
            dataKey="date"
            tickFormatter={shortDate}
            stroke={AXIS}
            tick={{ fill: AXIS, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={48}
            hide={compact}
          />
          <YAxis
            orientation="right"
            tickFormatter={axisPercent}
            stroke={AXIS}
            tick={{ fill: AXIS, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={compact ? 0 : 44}
            hide={compact}
            domain={['auto', 'auto']}
            allowDecimals={false}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ stroke: GRID }} />
          <Area
            type="monotone"
            dataKey="portfolio"
            stroke="none"
            fill={PORTFOLIO}
            fillOpacity={0.08}
            connectNulls
            isAnimationActive={false}
            tooltipType="none"
          />
          <Line
            type="monotone"
            dataKey="benchmark"
            stroke={BENCHMARK}
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="portfolio"
            stroke={PORTFOLIO}
            strokeWidth={2.5}
            dot={false}
            connectNulls
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
