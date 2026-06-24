import React from 'react';

interface ProgressBarProps {
  percent: number;
  warning?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ percent, warning = false }) => (
  <div className="h-[11px] rounded-[999px] bg-[#e9e1d6] overflow-hidden">
    <div
      className={`h-full rounded-[999px] transition-all duration-500 ${warning ? 'bg-gradient-to-r from-[var(--orange)] to-[var(--red)]' : 'bg-gradient-to-r from-[var(--violet)] to-[var(--teal)]'}`}
      style={{ width: `${Math.min(percent, 100)}%` }}
    />
  </div>
);
