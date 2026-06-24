import React from 'react';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';
import { formatCurrencyCompact } from '../lib/currency';
import { useStore } from '../store/dataStore';

const SUB_EMOJIS: Record<string, string> = {
  Spotify: '🎧', Netflix: '🎬', 'Cloud Storage': '☁', 'Design Tool': '✂',
  default: '🔄',
};

const SUB_SUGGESTIONS: Record<string, string> = {
  Spotify: 'Renews tomorrow.',
  Netflix: 'Renews in 4 days.',
  'Cloud Storage': 'Renews in 8 days.',
  'Design Tool': 'AI says unused. Consider cancelling.',
};

export const SubscriptionsPage: React.FC = () => {
  const store = useStore();
  const subscriptions = (store as any).subscriptions || [];

  const subs = subscriptions.length > 0 ? subscriptions : [
    { id: 'demo-1', name: 'Spotify', amount: 11900, interval: 'monthly' },
    { id: 'demo-2', name: 'Netflix', amount: 49900, interval: 'monthly' },
    { id: 'demo-3', name: 'Cloud Storage', amount: 13000, interval: 'monthly' },
    { id: 'demo-4', name: 'Design Tool', amount: 89900, interval: 'monthly' },
  ];

  return (
    <div className="page-layout">
      <GlassPanel>
        <PanelTitle title="Subscriptions" action={<button className="btn">Scan recurring bills</button>} />

        <div className="sub-grid">
          {subs.map((sub: any) => (
            <div key={sub.id} className="sub-card">
              <div className="card-head">
                <div>
                  <h3>{sub.name}</h3>
                  <p>{SUB_SUGGESTIONS[sub.name] || `Renews ${sub.interval}`}</p>
                </div>
                <div className="mini-icon">{SUB_EMOJIS[sub.name] || SUB_EMOJIS.default}</div>
              </div>
              <div className="amount-row">
                <span>{sub.interval === 'yearly' ? 'Yearly' : 'Monthly'}</span>
                <b className={sub.name === 'Design Tool' ? 'red' : ''}>
                  -{formatCurrencyCompact(sub.amount)}
                </b>
              </div>
            </div>
          ))}
        </div>
      </GlassPanel>

      <style>{`
        .sub-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .sub-card {
          min-height: 200px; padding: 20px; border-radius: 30px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.06);
          box-shadow: 0 14px 34px rgba(38,31,58,.06);
          transition: .25s ease;
        }
        [data-theme='dark'] .sub-card {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .sub-card:hover {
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

        @media (max-width: 1180px) { .sub-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 820px) { .sub-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};
