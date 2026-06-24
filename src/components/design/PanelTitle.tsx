import React from 'react';

interface PanelTitleProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export const PanelTitle: React.FC<PanelTitleProps> = ({ title, subtitle, action }) => (
  <div className="flex items-center justify-between gap-[14px] mb-[18px]">
    <h3 className="m-0 text-[24px] tracking-[-0.05em] font-bold">{title}</h3>
    {action ? action : subtitle ? (
      <span className="text-[var(--muted)] text-[12px] font-[950] uppercase tracking-[0.13em]">{subtitle}</span>
    ) : null}
  </div>
);
