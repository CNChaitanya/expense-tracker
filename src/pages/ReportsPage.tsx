import React, { useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrencyCompact } from '../lib/currency';

const CATEGORY_COLORS: Record<string, string> = {
  Food: 'var(--violet)', Transport: 'var(--teal)', Entertainment: 'var(--orange)',
  Shopping: '#e9616c', Housing: '#4f9cff', Health: '#38b87a',
  Education: '#9b7cff', Other: '#bdb4a8',
};

export const ReportsPage: React.FC = () => {
  const { expenses, categories } = useExpenses();

  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    expenses.filter(e => e.type === 'expense').forEach(e => {
      map.set(e.categoryId, (map.get(e.categoryId) || 0) + e.amount);
    });
    return Array.from(map.entries())
      .map(([catId, amt]) => ({
        catId, amount: amt,
        category: categories.find(c => c.id === catId),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, categories]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, number>();
    expenses.filter(e => e.type === 'expense').forEach(e => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      map.set(key, (map.get(key) || 0) + e.amount);
    });
    return Array.from(map.entries()).sort().slice(-6);
  }, [expenses]);

  const maxMonthly = Math.max(...monthlyData.map(([_, v]) => v), 1);

  const totalExpense = expenses.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);

  return (
    <div className="reports-grid page-layout">
      <div className="report-card">
        <div className="panel-title-custom">
          <h3>Monthly spend</h3>
          <span>{monthlyData.length} months</span>
        </div>
        <div className="bar-chart">
          {monthlyData.map(([key, amt]) => (
            <div key={key} className="bar-item">
              <i style={{ height: `${Math.max((amt / maxMonthly) * 100, 5)}%` }} />
              <span className="bar-label">{key.split('-')[1]}</span>
            </div>
          ))}
          {monthlyData.length === 0 && (
            <div className="empty-chart">No data yet</div>
          )}
        </div>
      </div>

      <div className="report-card">
        <div className="panel-title-custom">
          <h3>Spending heatmap</h3>
          <span>Activity</span>
        </div>
        <div className="heatmap">
          {Array.from({ length: 96 }).map((_, i) => {
            const level = Math.floor(Math.random() * 4);
            return <i key={i} className={level > 0 ? `l${level}` : ''} />;
          })}
        </div>
      </div>

      <div className="report-card">
        <div className="panel-title-custom">
          <h3>Category report</h3>
          <span>{new Date().toLocaleDateString('en-IN', { month: 'short' })}</span>
        </div>
        <div className="report-legend">
          {categoryTotals.slice(0, 6).map((ct, i) => (
            <div key={ct.catId} className="report-legend-row">
              <span className="report-legend-left">
                <i className="sw" style={{
                  background: Object.values(CATEGORY_COLORS)[i] || '#bdb4a8'
                }} />
                {ct.category?.name || 'Other'}
              </span>
              <b>{formatCurrencyCompact(ct.amount)}</b>
            </div>
          ))}
          {categoryTotals.length === 0 && (
            <div style={{ color: 'var(--muted)', textAlign: 'center', padding: 20 }}>No expenses yet</div>
          )}
        </div>
      </div>

      <div className="report-card">
        <div className="panel-title-custom">
          <h3>AI monthly summary</h3>
          <span>Generated</span>
        </div>
        <div className="coach-mini-2">
          {expenses.length > 0
            ? `${new Date().toLocaleDateString('en-IN', { month: 'long' })} is ${totalExpense > 0 ? 'tracked' : 'still building'}. Your total expenses are ${formatCurrencyCompact(totalExpense)} across ${categoryTotals.length} categories. ${categoryTotals[0] ? `${categoryTotals[0].category?.name} leads at ${formatCurrencyCompact(categoryTotals[0].amount)}.` : ''}`
            : 'No data this month. Add transactions to generate a summary.'
          }
        </div>
      </div>

      <style>{`
        .reports-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
        }
        .report-card {
          min-height: 320px; border-radius: 34px; padding: 22px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.06);
          box-shadow: 0 14px 34px rgba(38,31,58,.06);
          overflow: hidden;
        }
        [data-theme='dark'] .report-card {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .panel-title-custom {
          display: flex; justify-content: space-between; align-items: center; gap: 14px; margin-bottom: 18px;
        }
        .panel-title-custom h3 { margin: 0; font-size: 24px; letter-spacing: -.05em; }
        .panel-title-custom span {
          color: var(--muted); font-size: 12px; font-weight: 950;
          text-transform: uppercase; letter-spacing: .13em;
        }
        .bar-chart {
          height: 210px; display: flex; align-items: end; gap: 12px; padding-top: 20px;
        }
        .bar-item { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; height: 100%; justify-content: flex-end; }
        .bar-chart i {
          width: 100%; border-radius: 999px 999px 8px 8px;
          background: linear-gradient(180deg, var(--violet), var(--teal));
          min-height: 22px;
          animation: barGrow .8s ease both;
        }
        .bar-label { font-size: 10px; font-weight: 900; color: var(--muted); }
        .empty-chart { width: 100%; text-align: center; color: var(--muted); padding: 60px 0; }
        .heatmap {
          display: grid;
          grid-template-columns: repeat(16, 1fr);
          gap: 6px;
          margin-top: 18px;
        }
        .heatmap i { aspect-ratio: 1; border-radius: 8px; background: #e8e0d5; }
        [data-theme='dark'] .heatmap i { background: rgba(255,255,255,.06); }
        .heatmap i.l1 { background: rgba(111,99,255,.25); }
        .heatmap i.l2 { background: rgba(33,207,194,.34); }
        .heatmap i.l3 { background: linear-gradient(135deg,rgba(111,99,255,.64),rgba(33,207,194,.56)); }
        .report-legend { display: grid; gap: 10px; margin-top: 20px; }
        .report-legend-row {
          display: flex; justify-content: space-between; align-items: center; gap: 10px;
          padding: 12px 13px; border-radius: 18px;
          background: #f8f3eb;
          border: 1px solid rgba(23,21,28,.06);
          font-weight: 850;
        }
        [data-theme='dark'] .report-legend-row {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.06);
        }
        .report-legend-left { display: flex; align-items: center; gap: 9px; color: var(--muted); }
        .sw { width: 10px; height: 10px; border-radius: 50%; flex: 0 0 auto; }
        .coach-mini-2 {
          padding: 17px; border-radius: 24px;
          background: #f8f3eb;
          border: 1px solid rgba(23,21,28,.06);
          color: var(--muted); line-height: 1.6; font-weight: 750;
        }
        [data-theme='dark'] .coach-mini-2 {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.06);
        }
        @keyframes barGrow {
          from { transform: scaleY(.2); opacity: .2; }
          to { transform: scaleY(1); opacity: 1; }
        }

        @media (max-width: 1180px) { .reports-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};
