import React from 'react';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';

export const SettingsPage: React.FC = () => {
  return (
    <div className="settings-grid page-layout">
      <GlassPanel>
        <PanelTitle title="Preferences" subtitle="Account" />
        <div className="setting-row">
          <div>
            <strong>Compact rupee values</strong>
            <br /><small>Show ₹1.2L instead of long raw numbers</small>
          </div>
          <div className="switch"><i /></div>
        </div>
        <div className="setting-row">
          <div>
            <strong>Anomaly warnings</strong>
            <br /><small>Flag unusually large expenses</small>
          </div>
          <div className="switch active"><i /></div>
        </div>
        <div className="setting-row">
          <div>
            <strong>AI monthly summary</strong>
            <br /><small>Generate automatic spending summary</small>
          </div>
          <div className="switch"><i /></div>
        </div>
      </GlassPanel>

      <GlassPanel>
        <PanelTitle title="Profile" subtitle="Private" />
        <div className="form-row" style={{ marginBottom: 12 }}>
          <label>Name</label>
          <input defaultValue="Chandu" />
        </div>
        <div className="form-row" style={{ marginBottom: 12 }}>
          <label>Currency</label>
          <select defaultValue="INR">
            <option value="INR">Indian Rupee — INR</option>
          </select>
        </div>
        <div className="form-row">
          <label>Monthly budget reset</label>
          <select defaultValue="1st">
            <option value="1st">1st of every month</option>
          </select>
        </div>
      </GlassPanel>

      <style>{`
        .settings-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
        }
        .setting-row {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 16px; border-radius: 22px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.06);
          margin-top: 12px;
        }
        [data-theme='dark'] .setting-row {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .setting-row strong { display: block; font-size: 15px; }
        .setting-row small { color: var(--muted); font-weight: 750; font-size: 13px; }
        .switch {
          width: 54px; height: 30px; border-radius: 999px;
          background: var(--line); padding: 4px; flex: 0 0 auto;
          cursor: pointer; transition: .2s ease;
        }
        .switch.active { background: var(--violet); }
        .switch i {
          display: block; width: 22px; height: 22px; border-radius: 50%;
          background: white; transition: .2s ease;
        }
        .switch.active i { margin-left: 26px; }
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
        }

        @media (max-width: 1180px) { .settings-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
};
