import React from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { useStreaks } from '../hooks/useStreaks';
import { Activity } from 'lucide-react';
import { motion } from 'framer-motion';

export const FinancialHealthScore: React.FC = () => {
  const { expenses } = useExpenses();
  const { categories } = useBudgets();
  const streak = useStreaks();

  const calculateScore = () => {
    if (expenses.length === 0) return 0;
    const totalBudget = categories.reduce((sum, c) => sum + c.budgetAmount, 0);
    const totalSpent = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    let budgetScore = 100;
    if (totalBudget > 0) {
      const ratio = totalSpent / totalBudget;
      if (ratio > 1) budgetScore = Math.max(0, 100 - (ratio - 1) * 100);
    }
    const streakScore = Math.min(streak * 5, 100);
    const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    let savingsScore = 0;
    if (totalIncome > 0) {
      const savingsRate = (totalIncome - totalSpent) / totalIncome;
      savingsScore = Math.max(0, savingsRate * 100);
    }
    const uniqueCats = new Set(expenses.map(e => e.categoryId)).size;
    const diversityScore = Math.min(uniqueCats * 20, 100);
    return Math.round(budgetScore * 0.4 + streakScore * 0.2 + savingsScore * 0.3 + diversityScore * 0.1);
  };

  const score = calculateScore();
  const color = score > 70 ? 'text-[var(--success)]' : score > 40 ? 'text-[var(--warning)]' : 'text-[var(--danger)]';
  const strokeColor = score > 70 ? '#34d399' : score > 40 ? '#fbbf24' : '#f87171';

  return (
    <div className="glass-card p-6 flex items-center justify-between overflow-hidden relative group">
      <div className="space-y-1 relative z-10">
        <h2 className="text-lg font-semibold flex items-center gap-2">
          Health Score <Activity size={16} className="text-[var(--brand)]" />
        </h2>
        <p className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider">
          {score > 70 ? 'Good shape' : score > 40 ? 'Needs attention' : 'Take action'}
        </p>
      </div>

      <div className="relative flex items-center justify-center h-20 w-20 z-10">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="40" cy="40" r="32" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-[var(--border-color)]" />
          <motion.circle
            cx="40" cy="40" r="32" stroke={strokeColor} strokeWidth="6" fill="transparent"
            strokeDasharray={201.06}
            initial={{ strokeDashoffset: 201.06 }}
            animate={{ strokeDashoffset: 201.06 - (201.06 * score) / 100 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute text-xl font-bold ${color}`}>{score}</span>
      </div>
    </div>
  );
};
