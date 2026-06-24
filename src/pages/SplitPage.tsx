import React, { useState } from 'react';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';

export const SplitPage: React.FC = () => {
  const [total, setTotal] = useState('2400');
  const [people, setPeople] = useState('Chandu, Rahul, Aditi, Sneha');
  const [splitType, setSplitType] = useState('equal');
  const [result, setResult] = useState<{ name: string; amount: number; paid: boolean }[] | null>(null);

  const calculateSplit = () => {
    const amt = parseFloat(total.replace(/[₹,\s]/g, '')) || 0;
    const names = people.split(',').map(s => s.trim()).filter(Boolean);
    if (names.length === 0 || amt <= 0) return;

    if (splitType === 'equal') {
      const each = Math.round(amt / names.length);
      setResult(names.map((n, i) => ({
        name: n,
        amount: i === 0 ? amt : each,
        paid: i === 0,
      })));
    }
  };

  const shareMessage = result
    ? `Please pay ₹${(result[1]?.amount || 0).toLocaleString('en-IN')} for the bill split.`
    : '';

  return (
    <div className="split-layout page-layout">
      <GlassPanel>
        <PanelTitle title="Bill splitter" subtitle="Smart split" />

        <div className="split-bill">
          <div className="form-row">
            <label>Total bill</label>
            <input value={`₹${total}`} onChange={e => setTotal(e.target.value.replace(/₹/g, ''))} />
          </div>
          <div className="form-row">
            <label>People (comma separated)</label>
            <input value={people} onChange={e => setPeople(e.target.value)} />
          </div>
          <div className="form-row">
            <label>Split type</label>
            <select value={splitType} onChange={e => setSplitType(e.target.value)}>
              <option value="equal">Equal split</option>
              <option value="custom">Custom split</option>
              <option value="percentage">Percentage split</option>
            </select>
          </div>
          <button className="btn" onClick={calculateSplit}>Calculate Split</button>
        </div>
      </GlassPanel>

      <GlassPanel>
        <PanelTitle
          title="Result"
          subtitle={result ? `₹${result.reduce((s, r) => s + r.amount, 0).toLocaleString('en-IN')} total` : ''}
        />

        {result ? result.map((r, i) => (
          <div key={i} className="person-row">
            <span>{r.paid ? `${r.name} paid` : `${r.name} owes`}</span>
            <b>₹{r.amount.toLocaleString('en-IN')}</b>
          </div>
        )) : (
          <div className="person-row">
            <span>Enter bill details and calculate</span>
          </div>
        )}

        {shareMessage && (
          <div className="coach-mini" style={{ marginTop: 14 }}>
            Share message: "{shareMessage}"
          </div>
        )}
      </GlassPanel>

      <style>{`
        .split-layout {
          display: grid;
          grid-template-columns: minmax(0,.9fr) minmax(0,1.1fr);
          gap: 18px;
        }
        .split-bill { display: grid; gap: 13px; }
        .form-row { display: grid; gap: 8px; }
        label {
          color: var(--muted); font-size: 12px;
          text-transform: uppercase; letter-spacing: .13em; font-weight: 950;
        }
        input, select {
          width: 100%; border: 1px solid rgba(23,21,28,.08);
          border-radius: 18px; background: #fffdf8;
          color: var(--ink); padding: 14px 15px;
          font-weight: 750; outline: 0;
        }
        [data-theme='dark'] input, [data-theme='dark'] select {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.08);
          color: var(--ink);
        }
        .person-row {
          display: flex; justify-content: space-between; align-items: center; gap: 12px;
          padding: 13px; border-radius: 20px;
          background: #f8f3eb;
          border: 1px solid rgba(23,21,28,.05);
          margin-bottom: 10px; font-weight: 850;
        }
        [data-theme='dark'] .person-row {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.06);
        }
        .coach-mini {
          padding: 17px; border-radius: 24px;
          background: #f8f3eb;
          border: 1px solid rgba(23,21,28,.06);
          color: var(--muted); line-height: 1.6; font-weight: 750;
        }
        [data-theme='dark'] .coach-mini {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.06);
        }

        @media (max-width: 1180px) { .split-layout { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};
