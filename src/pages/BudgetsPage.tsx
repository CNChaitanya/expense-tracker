import React, { useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { formatCurrencyCompact } from '../lib/currency';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';
import { ProgressBar } from '../components/design/ProgressBar';

const CATEGORY_EMOJIS: Record<string, string> = {
  Food: '🍽', Transport: '🚌', Shopping: '🛍', Housing: '🏠',
  Entertainment: '🎬', Health: '⚕', Education: '📚', Other: '📦',
};

export const BudgetsPage: React.FC = () => {
  const { expenses } = useExpenses();
  const { categories } = useBudgets();

  const budgetCards = useMemo(() => {
    return categories
      .filter(c => c.type === 'expense')
      .map(cat => {
        const spent = expenses
          .filter(e => e.categoryId === cat.id && e.type === 'expense')
          .reduce((s, e) => s + e.amount, 0);
        const percent = cat.budgetAmount > 0 ? Math.round((spent / cat.budgetAmount) * 100) : 0;
        const remaining = cat.budgetAmount - spent;
        return {
          id: cat.id,
          name: cat.name,
          budgetAmount: cat.budgetAmount,
          spent,
          remaining,
          percent,
          overBudget: cat.budgetAmount > 0 && spent > cat.budgetAmount,
          hasBudget: cat.budgetAmount > 0,
          emoji: CATEGORY_EMOJIS[cat.name] || '📦',
        };
      })
      .sort((a, b) => b.spent - a.spent);
  }, [categories, expenses]);

  return (
    <div className="page-layout">
      <GlassPanel>
        <PanelTitle title="Monthly budgets" action={<button className="btn">+ New Budget</button>} />

        <div className="budget-grid">
          {budgetCards.filter(b => b.hasBudget).map(card => (
            <div key={card.id} className="budget-card">
              <div className="card-head">
                <div>
                  <h3>{card.name}</h3>
                  <p>{card.overBudget ? 'Over budget. Review needed.' : card.percent > 70 ? 'Approaching limit.' : 'On track.'}</p>
                </div>
                <div className="mini-icon">{card.emoji}</div>
              </div>
              <ProgressBar percent={card.percent} warning={card.overBudget || card.percent >= 90} />
              <div className="amount-row">
                <span>{formatCurrencyCompact(card.spent)} spent</span>
                <b className={card.overBudget ? 'red' : ''}>
                  {card.overBudget
                    ? `${formatCurrencyCompact(Math.abs(card.remaining))} over`
                    : `${formatCurrencyCompact(card.remaining)} left`}
                </b>
              </div>
            </div>
          ))}

          {budgetCards.filter(b => !b.hasBudget).map(card => (
            <div key={card.id} className="budget-card">
              <div className="card-head">
                <div>
                  <h3>{card.name}</h3>
                  <p>No budget set. Click to configure.</p>
                </div>
                <div className="mini-icon">{card.emoji}</div>
              </div>
              <ProgressBar percent={0} />
              <div className="amount-row">
                <span>{formatCurrencyCompact(card.spent)} spent</span>
                <b style={{ color: 'var(--muted)' }}>No limit</b>
              </div>
            </div>
          ))}

          {budgetCards.length === 0 && (
            <div className="budget-card" style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40 }}>
              <p style={{ color: 'var(--muted)' }}>No categories found. Add transactions to see budgets.</p>
            </div>
          )}
        </div>
      </GlassPanel>

      <style>{`
        .budget-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .budget-card {
          min-height: 230px; padding: 20px; border-radius: 30px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.06);
          box-shadow: 0 14px 34px rgba(38,31,58,.06);
          transition: .25s ease;
        }
        [data-theme='dark'] .budget-card {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .budget-card:hover {
          transform: translateY(-5px);
          box-shadow: var(--shadow2);
        }
        .card-head {
          display: flex; align-items: flex-start;
          justify-content: space-between; gap: 12px; margin-bottom: 20px;
        }
        .card-head h3 { margin: 0 0 5px; font-size: 22px; letter-spacing: -.05em; }
        .card-head p { margin: 0; color: var(--muted); line-height: 1.55; font-weight: 750; font-size: 14px; }
        .mini-icon {
          width: 48px; height: 48px; display: grid; place-items: center;
          border-radius: 18px; font-size: 22px;
          background: linear-gradient(135deg,var(--violet),var(--teal));
          color: white; box-shadow: 0 16px 30px rgba(111,99,255,.18);
        }
        .amount-row {
          display: flex; justify-content: space-between; gap: 14px;
          margin-top: 14px; color: var(--muted); font-weight: 850;
        }
        .amount-row .red { color: var(--red); }

        @media (max-width: 1180px) { .budget-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 820px) { .budget-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};
