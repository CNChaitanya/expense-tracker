import React, { useMemo } from 'react';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';
import { ProgressBar } from '../components/design/ProgressBar';
import { formatCurrencyCompact } from '../lib/currency';
import { useStore } from '../store/dataStore';

const GOAL_EMOJIS: Record<string, string> = {
  'Emergency Reserve': '🛡',
  'MacBook Fund': '💻',
  'Travel Capital': '✈',
  default: '🎯',
};

interface GoalCard {
  id: string; name: string; current: number; target: number; percent: number; emoji: string;
}

export const GoalsPage: React.FC = () => {
  const store = useStore();
  const goals = (store as any).savingsGoals || [];

  const goalCards: GoalCard[] = useMemo(() => {
    if (goals.length > 0) {
      return goals.map((g: { id: string; name: string; currentAmount: number; targetAmount: number }) => ({
        id: g.id,
        name: g.name,
        current: g.currentAmount || 0,
        target: g.targetAmount || 1,
        percent: g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0,
        emoji: GOAL_EMOJIS[g.name] || GOAL_EMOJIS.default,
      }));
    }
    return [
      { id: 'demo-1', name: 'Emergency Reserve', current: 8400000, target: 15000000, percent: 56, emoji: '🛡' },
      { id: 'demo-2', name: 'MacBook Fund', current: 6100000, target: 12000000, percent: 51, emoji: '💻' },
      { id: 'demo-3', name: 'Travel Capital', current: 2800000, target: 7500000, percent: 37, emoji: '✈' },
    ];
  }, [goals]);

  return (
    <div className="page-layout">
      <GlassPanel>
        <PanelTitle title="Goal vaults" action={<button className="btn">+ Add Goal</button>} />

        <div className="goal-grid">
          {goalCards.map(card => (
            <div key={card.id} className="goal-card">
              <div className="card-head">
                <div>
                  <h3>{card.name}</h3>
                  <p>{formatCurrencyCompact(card.current)} of {formatCurrencyCompact(card.target)} secured.</p>
                </div>
                <div className="mini-icon">{card.emoji}</div>
              </div>
              <ProgressBar percent={card.percent} />
              <div className="amount-row">
                <span>{card.percent}% complete</span>
                <b>{formatCurrencyCompact(card.target - card.current)} to go</b>
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>

      <style>{`
        .goal-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .goal-card {
          min-height: 230px; padding: 20px; border-radius: 30px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.06);
          box-shadow: 0 14px 34px rgba(38,31,58,.06);
          transition: .25s ease;
        }
        [data-theme='dark'] .goal-card {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .goal-card:hover {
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

        @media (max-width: 1180px) { .goal-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 820px) { .goal-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};
