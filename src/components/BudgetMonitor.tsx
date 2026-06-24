import React from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { formatCurrencyCompact, calculatePercentage } from '../lib/currency';

export const BudgetMonitor: React.FC = () => {
  const { expenses } = useExpenses();
  const { categories } = useBudgets();

  const budgetStats = categories
    .filter(cat => cat.budgetAmount > 0)
    .map(cat => {
      const spent = expenses
        .filter(e => e.categoryId === cat.id && e.type === 'expense')
        .reduce((sum, e) => sum + e.amount, 0);
      return { ...cat, spent, percentage: calculatePercentage(spent, cat.budgetAmount) };
    });

  if (budgetStats.length === 0) return null;

  return (
    <div className="glass-card p-6 space-y-5">
      <h2 className="text-lg font-semibold">Budgets</h2>
      <div className="space-y-5">
        {budgetStats.map(stat => {
          const over = stat.percentage >= 100;
          const warn = stat.percentage >= 80 && !over;
          return (
            <div key={stat.id} className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">{stat.name}</span>
                <span className="text-xs text-[var(--text-muted)] font-medium">
                  {formatCurrencyCompact(stat.spent)} / {formatCurrencyCompact(stat.budgetAmount)}
                </span>
              </div>
              <div className="h-2 bg-[var(--surface-soft)] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    over ? 'bg-[var(--danger)]' : warn ? 'bg-[var(--warning)]' : 'bg-[var(--brand)]'
                  }`}
                  style={{ width: `${Math.min(stat.percentage, 100)}%` }}
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  {Math.round(stat.percentage)}% used
                </span>
                {over && <span className="text-[10px] font-semibold text-[var(--danger)] uppercase tracking-wider">Exceeded</span>}
                {warn && <span className="text-[10px] font-semibold text-[var(--warning)] uppercase tracking-wider">Limit near</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
