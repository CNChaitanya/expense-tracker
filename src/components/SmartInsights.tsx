import React, { useState, useEffect } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { Lightbulb, TrendingUp, AlertTriangle, Target } from 'lucide-react';
import { formatCurrencyCompact } from '../lib/currency';

export const SmartInsights: React.FC = () => {
  const { expenses, categories } = useExpenses();
  const { categories: budgets } = useBudgets();
  const [currentIndex, setCurrentIndex] = useState(0);

  const getInsights = () => {
    const insights = [];
    if (expenses.length === 0) return [{ icon: <Lightbulb size={18} />, text: "Add some expenses to get smart insights" }];

    const categoryTotals: Record<string, number> = {};
    expenses.forEach(e => {
      if (e.type === 'expense') categoryTotals[e.categoryId] = (categoryTotals[e.categoryId] || 0) + e.amount;
    });
    let topCatId = ''; let maxAmt = 0;
    for (const [id, amt] of Object.entries(categoryTotals)) { if (amt > maxAmt) { maxAmt = amt; topCatId = id; } }
    const topCatName = categories.find(c => c.id === topCatId)?.name || 'Unknown';
    if (maxAmt > 0) insights.push({ icon: <TrendingUp size={18} className="text-[var(--warning)]" />, text: `${topCatName} is your top category this month (${formatCurrencyCompact(maxAmt)}).` });

    const biggest = [...expenses].filter(e => e.type === 'expense').sort((a, b) => b.amount - a.amount)[0];
    if (biggest) insights.push({ icon: <AlertTriangle size={18} className="text-[var(--danger)]" />, text: `Largest expense: ${formatCurrencyCompact(biggest.amount)} for ${biggest.note || categories.find(c => c.id === biggest.categoryId)?.name || 'Unknown'}.` });

    const totalBudget = budgets.reduce((sum, c) => sum + c.budgetAmount, 0);
    const totalSpent = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    if (totalBudget > 0) {
      const isUnder = totalSpent <= totalBudget;
      insights.push({ icon: <Target size={18} className={isUnder ? 'text-[var(--success)]' : 'text-[var(--danger)]'} />, text: isUnder ? "You're under budget this month." : "You've exceeded your total budget." });
    }
    return insights.length > 0 ? insights : [{ icon: <Lightbulb size={18} />, text: "Keep tracking to see more insights." }];
  };

  const insights = getInsights();

  useEffect(() => {
    if (insights.length <= 1) return;
    const interval = setInterval(() => setCurrentIndex(prev => (prev + 1) % insights.length), 5000);
    return () => clearInterval(interval);
  }, [insights.length]);

  return (
    <div className="glass-card p-4 flex items-center gap-4 overflow-hidden relative min-h-[64px]">
      <div className="shrink-0 p-2.5 rounded-xl bg-[var(--brand-muted)]">
        {insights[currentIndex]?.icon}
      </div>
      <p key={currentIndex} className="font-medium text-sm text-[var(--text-secondary)] leading-relaxed">
        {insights[currentIndex]?.text}
      </p>
    </div>
  );
};
