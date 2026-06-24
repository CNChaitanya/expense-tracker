import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useExpenses } from '../hooks/useExpenses';

export const TrendChart: React.FC = () => {
  const { expenses } = useExpenses();

  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  
  const data = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dayTotal = expenses
      .filter(e => {
        const d = new Date(e.date);
        return d.getDate() === day && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear() && e.type === 'expense';
      })
      .reduce((sum, e) => sum + e.amount, 0);
    return { day, amount: dayTotal / 100 };
  });

  return (
    <div className="glass-card p-6 h-[400px]">
      <h2 className="text-lg font-semibold mb-4">Daily Spending Trend</h2>
      <ResponsiveContainer width="100%" height="90%">
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-color)" />
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-muted)', fontSize: 11, fontWeight: 500 }} tickFormatter={(val) => `₹${val}`} />
          <Tooltip
            contentStyle={{
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border-color)',
              borderRadius: '12px',
              backdropFilter: 'blur(10px)',
              boxShadow: 'var(--card-shadow)',
              color: 'var(--text-primary)',
            }}
            labelFormatter={(val) => `Day ${val}`}
          />
          <Line type="monotone" dataKey="amount" stroke="var(--brand)" strokeWidth={3} dot={{ r: 0 }} activeDot={{ r: 5, strokeWidth: 0, fill: 'var(--brand)' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
