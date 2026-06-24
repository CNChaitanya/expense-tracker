import React from 'react';
import { formatCurrencyCompact } from '../lib/currency';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { motion } from 'framer-motion';

interface SummaryCardsProps {
  spent: number;
  income: number;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ spent, income }) => {
  const balance = income - spent;

  const animatedSpent = useAnimatedNumber(spent);
  const animatedIncome = useAnimatedNumber(income);
  const animatedBalance = useAnimatedNumber(balance);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="glass-card p-6 flex flex-col justify-center relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[var(--danger)] to-[var(--danger)] opacity-60" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2">Total Spent</span>
        <motion.span
          key={spent}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="text-3xl lg:text-4xl font-bold text-[var(--danger)] tabular-nums tracking-tight"
        >
          {formatCurrencyCompact(animatedSpent)}
        </motion.span>
      </div>

      <div className="glass-card p-6 flex flex-col justify-center relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[var(--success)] to-[var(--success)] opacity-60" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2">Total Income</span>
        <motion.span
          key={income}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="text-3xl lg:text-4xl font-bold text-[var(--success)] tabular-nums tracking-tight"
        >
          {formatCurrencyCompact(animatedIncome)}
        </motion.span>
      </div>

      <div className="glass-card p-6 flex flex-col justify-center relative overflow-hidden group">
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[var(--brand)] to-[#8b7aff] opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-muted)] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)] mb-2 relative z-10">Net Balance</span>
        <motion.span
          key={balance}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 15 }}
          className="text-3xl lg:text-4xl font-bold text-gradient-brand tabular-nums tracking-tight relative z-10"
        >
          {formatCurrencyCompact(animatedBalance)}
        </motion.span>
      </div>
    </div>
  );
};
