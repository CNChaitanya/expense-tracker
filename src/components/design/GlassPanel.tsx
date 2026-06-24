import React from 'react';

interface GlassPanelProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  as?: 'div' | 'section' | 'article' | 'header';
}

export const GlassPanel: React.FC<GlassPanelProps> = ({ children, className = '', style, as: Tag = 'div' }) => (
  <Tag
    className={`rounded-[34px] p-[22px] glass-panel overflow-hidden ${className}`}
    style={style}
  >
    {children}
  </Tag>
);
