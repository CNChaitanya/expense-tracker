import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useExpenses } from '../hooks/useExpenses';

const COLORS = ['#6a9eff', '#8b7aff', '#34d399', '#fbbf24', '#f87171', '#60a5fa', '#a78bfa', '#f472b6'];

export const CategoryChart: React.FC = () => {
  const { expenses, categories } = useExpenses();

  const data = categories.map(cat => {
    const total = expenses.filter(e => e.categoryId === cat.id && e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    return { name: cat.name, value: total / 100, raw: total };
  }).filter(d => d.value > 0);

  return (
    <div className="glass-card p-6 h-[400px] flex flex-col">
      <h2 className="text-lg font-semibold mb-4">Spending by Category</h2>
      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height="90%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'var(--surface-elevated)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                backdropFilter: 'blur(10px)',
                boxShadow: 'var(--card-shadow)',
              }}
              formatter={(value) => [`₹${Number(value ?? 0).toFixed(0)}`, 'Spent']}
            />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex-1 flex items-center justify-center text-[var(--text-muted)] text-sm italic">No data available</div>
      )}
      {/* legend */}
      <div className="flex flex-wrap gap-3 mt-2 justify-center">
        {data.map((d, i) => (
          <div key={d.name} className="flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            <span>{d.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
