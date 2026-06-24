import React from 'react';

interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  trend?: string;
  trendColor?: 'green' | 'red' | 'orange' | 'default';
}

export const MetricCard: React.FC<MetricCardProps> = ({ icon, label, value, trend, trendColor = 'default' }) => {
  const trendClass = {
    green: 'text-[var(--green)]',
    red: 'text-[var(--red)]',
    orange: 'text-[var(--orange)]',
    default: 'text-[var(--muted)]',
  }[trendColor];

  return (
    <div className="stat">
      <div className="stat-icon">{icon}</div>
      <small>{label}</small>
      <strong>{value}</strong>
      {trend && <p className={trendClass}>{trend}</p>}
      <style>{`
        .stat {
          min-height: 160px;
          padding: 19px;
          border-radius: 30px;
          background: rgba(255,255,255,.64);
          border: 1px solid rgba(255,255,255,.84);
          box-shadow: var(--shadow2);
          overflow: hidden;
          position: relative;
          transition: transform .25s ease, box-shadow .25s ease;
        }
        .stat:hover {
          transform: translateY(-5px);
          box-shadow: var(--shadow);
        }
        .stat::after {
          content: "";
          position: absolute;
          right: -36px;
          top: -42px;
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: rgba(111,99,255,.10);
        }
        .stat-icon {
          width: 44px;
          height: 44px;
          border-radius: 17px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, var(--violet), var(--teal));
          color: white;
          margin-bottom: 18px;
          position: relative;
          z-index: 1;
          font-weight: 950;
          font-size: 18px;
        }
        .stat small {
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.13em;
          font-size: 10px;
          font-weight: 950;
          position: relative;
          z-index: 1;
        }
        .stat strong {
          display: block;
          margin-top: 8px;
          font-size: clamp(26px, 3vw, 36px);
          letter-spacing: -0.07em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          position: relative;
          z-index: 1;
        }
        .stat p {
          margin: 10px 0 0;
          color: var(--muted);
          font-size: 13px;
          line-height: 1.35;
          font-weight: 750;
          position: relative;
          z-index: 1;
        }
        [data-theme='dark'] .stat {
          background: rgba(30,27,40,.64);
          border: 1px solid rgba(255,255,255,.08);
        }
        [data-theme='dark'] .stat::after {
          background: rgba(111,99,255,.06);
        }
      `}</style>
    </div>
  );
};
