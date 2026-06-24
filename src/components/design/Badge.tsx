import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'warning' | 'success' | 'danger';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const colors = {
    default: 'bg-[rgba(111,99,255,.10)] text-[var(--violet)]',
    warning: 'bg-[rgba(242,166,75,.10)] text-[var(--orange)]',
    success: 'bg-[rgba(56,184,122,.10)] text-[var(--green)]',
    danger: 'bg-[rgba(233,97,108,.10)] text-[var(--red)]',
  };

  return (
    <span className={`inline-flex px-[9px] py-[6px] rounded-[999px] text-[11px] font-[950] ${colors[variant]} ${className}`}>
      {children}
    </span>
  );
};
