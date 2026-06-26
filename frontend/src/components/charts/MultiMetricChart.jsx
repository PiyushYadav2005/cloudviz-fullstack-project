import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatTime } from '../../utils/severity.js';

const SERIES = [
  { key: 'cpu', color: '#00D4B8', label: 'CPU' },
  { key: 'memory', color: '#5B8DEF', label: 'Memory' },
  { key: 'storage', color: '#F5A623', label: 'Storage' },
  { key: 'network', color: '#FF5470', label: 'Network' },
];

export default function MultiMetricChart({ data }) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid stroke="#1B2330" vertical={false} />
          <XAxis
            dataKey="timestamp"
            tickFormatter={formatTime}
            stroke="#566074"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            minTickGap={32}
          />
          <YAxis domain={[0, 100]} stroke="#566074" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={32} />
          <Tooltip
            contentStyle={{ background: '#161D29', border: '1px solid #212935', borderRadius: 8, fontSize: 12 }}
            labelFormatter={formatTime}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {SERIES.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
