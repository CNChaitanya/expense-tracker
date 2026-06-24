import React from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';

export const MonthlyReportCard: React.FC = () => {
  const { expenses } = useExpenses();
  const { categories } = useBudgets();

  const totalBudget = categories.reduce((sum, c) => sum + c.budgetAmount, 0);
  const totalSpent = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);

  if (totalBudget === 0) return null;

  const percentage = (totalSpent / totalBudget) * 100;
  
  let grade: string;
  let message: string;
  let color: string;
  
  if (percentage <= 70) { grade = 'A+'; message = 'Crushing it!'; color = '#34d399'; }
  else if (percentage <= 80) { grade = 'A'; message = 'Excellent!'; color = '#34d399'; }
  else if (percentage <= 90) { grade = 'B'; message = 'Looking good!'; color = '#6a9eff'; }
  else if (percentage <= 100) { grade = 'C'; message = 'Almost there!'; color = '#fbbf24'; }
  else if (percentage <= 110) { grade = 'D'; message = 'Uh oh!'; color = '#f97316'; }
  else { grade = 'F'; message = 'Emergency!'; color = '#f87171'; }

  return (
    <div className="glass-card p-5 flex items-center justify-between overflow-hidden relative group">
      <div className="relative z-10">
        <h2 className="text-lg font-semibold tracking-tight mb-0.5">Financial Grade</h2>
        <p className="text-[11px] text-[var(--text-muted)] font-medium">{message}</p>
      </div>
      <div className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl font-bold shadow-lg" style={{ background: 'var(--surface-soft)', color, border: '1px solid var(--border-color)' }}>
        {grade}
      </div>
    </div>
  );
};
