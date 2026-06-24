import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrencyCompact } from '../lib/currency';
import { motion } from 'framer-motion';

export const ExpenseHeatmap: React.FC = () => {
  const { expenses } = useExpenses();
  const [mode, setMode] = useState<'spend' | 'frequency'>('spend');

  const getHeatmapData = () => {
    const today = new Date();
    const data = [];
    let maxValue = 0;
    for (let i = 364; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayTxns = expenses.filter(e => new Date(e.date).toISOString().split('T')[0] === dateStr);
      const dayTotal = dayTxns.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
      const val = mode === 'spend' ? dayTotal : dayTxns.length;
      if (val > maxValue) maxValue = val;
      data.push({ date: dateStr, value: val, total: dayTotal });
    }
    return { data, maxValue };
  };

  const { data, maxValue } = getHeatmapData();

  const getColor = (val: number) => {
    if (val === 0) return 'bg-[var(--surface-soft)]';
    const intensity = maxValue > 0 ? val / maxValue : 0;
    if (intensity < 0.25) return 'bg-[var(--brand)]/20';
    if (intensity < 0.5) return 'bg-[var(--brand)]/40';
    if (intensity < 0.75) return 'bg-[var(--brand)]/60';
    return 'bg-[var(--brand)]';
  };

  const weeks = [];
  for (let i = 0; i < data.length; i += 7) weeks.push(data.slice(i, i + 7));

  return (
    <div className="glass-card p-6 space-y-5 overflow-hidden relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold">Spending Heatmap</h2>
          <p className="text-xs text-[var(--text-muted)] font-medium mt-0.5">Activity over 52 weeks</p>
        </div>
        <div className="flex bg-[var(--surface-soft)] p-0.5 rounded-lg border border-[var(--border-subtle)]">
          <button onClick={() => setMode('spend')} className={`px-3.5 py-1.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all ${mode === 'spend' ? 'bg-[var(--brand)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>Spend</button>
          <button onClick={() => setMode('frequency')} className={`px-3.5 py-1.5 rounded-md text-[10px] font-semibold uppercase tracking-wider transition-all ${mode === 'frequency' ? 'bg-[var(--brand)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>Freq</button>
        </div>
      </div>

      <div className="overflow-x-auto pb-2 no-scrollbar -mx-2 px-2">
        <div className="flex gap-1" style={{ width: 'max-content' }}>
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="flex flex-col gap-1">
              {week.map((day, dIdx) => (
                <motion.div
                  key={day.date}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: (wIdx * 0.01) + (dIdx * 0.005) }}
                  className={`w-[10px] h-[10px] sm:w-[13px] sm:h-[13px] rounded-[3px] transition-all hover:scale-150 cursor-pointer group relative ${getColor(day.value)}`}
                >
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2.5 py-2 bg-[var(--bg-deep)] text-[var(--text-primary)] text-[10px] font-medium rounded-xl opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-[100] transition-all shadow-xl border border-[var(--border-subtle)] scale-50 group-hover:scale-100 origin-bottom">
                    <p className="text-[var(--text-muted)] mb-0.5">{new Date(day.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
                    <p className="text-sm font-semibold">{formatCurrencyCompact(day.total)}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-4">
          {['Jan','Mar','May','Jul','Sep','Nov'].map(m => (
            <span key={m} className="text-[9px] font-semibold uppercase text-[var(--text-muted)] tracking-wider">{m}</span>
          ))}
        </div>
        <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <span>Less</span>
          {['bg-[var(--surface-soft)]','bg-[var(--brand)]/20','bg-[var(--brand)]/40','bg-[var(--brand)]/60','bg-[var(--brand)]'].map(c => (
            <div key={c} className={`w-[10px] h-[10px] rounded-[2px] ${c}`} />
          ))}
          <span>More</span>
        </div>
      </div>
    </div>
  );
};
