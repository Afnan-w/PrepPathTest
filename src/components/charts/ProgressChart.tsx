import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface ChartPoint {
  label: string;
  value: number;
}

export function ProgressChart({ data, label = 'Score' }: { data: ChartPoint[]; label?: string }) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-muted dark:text-cream/60">Complete a test to see progress.</p>;
  }
  return (
    <div className="h-64 w-full" aria-label={`${label} progress chart`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 8, left: -20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
          <XAxis dataKey="label" tick={{ fontSize: 11 }} stroke="currentColor" />
          <YAxis tick={{ fontSize: 11 }} stroke="currentColor" domain={[0, 'auto']} />
          <Tooltip
            contentStyle={{ borderRadius: 12, fontSize: 12 }}
            formatter={(value) => [String(value), label]}
          />
          <Bar dataKey="value" fill="#d62839" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
