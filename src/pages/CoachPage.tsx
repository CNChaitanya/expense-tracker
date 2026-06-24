import React, { useState } from 'react';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';

const SUGGESTIONS = [
  { title: 'Can I afford a ₹20K purchase?', desc: 'Checks your current budget and goals.' },
  { title: 'Where did my money go?', desc: 'Explains spending by category.' },
  { title: 'Make a strict 7-day plan.', desc: 'Creates a practical savings plan.' },
  { title: 'What should I cancel?', desc: 'Finds wasteful subscriptions.' },
];

export const CoachPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [answer, setAnswer] = useState<string | null>(null);

  const handleAsk = () => {
    if (!input.trim()) return;
    setAnswer('You can save roughly ₹4,800 this month by reducing entertainment spend by 18%, pausing unused subscriptions, and setting a daily spending cap from Monday to Friday.');
    setInput('');
  };

  const handleSuggestion = (text: string) => {
    setInput(text);
    setAnswer('You can save roughly ₹4,800 this month by reducing entertainment spend by 18%, pausing unused subscriptions, and setting a daily spending cap from Monday to Friday.');
  };

  return (
    <div className="coach-layout page-layout">
      <div className="coach-hero">
        <h2>Your private money coach.</h2>
        <p>Ask questions like "Why did I overspend?", "Can I afford this?", "Create a 7-day savings plan", or "Find subscriptions I should cancel."</p>
        <div className="prompt-box">
          <input
            placeholder="Ask Expenso AI about your money..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAsk()}
          />
          <button className="btn" onClick={handleAsk}>Ask</button>
        </div>
        {answer && <div className="coach-answer">{answer}</div>}
      </div>

      <GlassPanel>
        <PanelTitle title="Suggested prompts" subtitle="Try these" />
        {SUGGESTIONS.map((s, i) => (
          <div key={i} className="suggestion" onClick={() => handleSuggestion(s.title)}>
            <strong>{s.title}</strong>
            {s.desc}
          </div>
        ))}
      </GlassPanel>

      <style>{`
        .coach-layout {
          display: grid;
          grid-template-columns: minmax(0,1fr) 360px;
          gap: 18px;
        }
        .coach-hero {
          min-height: 500px; border-radius: 42px; padding: 28px;
          color: white;
          background:
            radial-gradient(circle at 83% 8%, rgba(33,207,194,.40), transparent 34%),
            radial-gradient(circle at 12% 0%, rgba(111,99,255,.56), transparent 40%),
            linear-gradient(135deg,#17151c,#292339);
          box-shadow: 0 42px 100px rgba(38,31,58,.18);
          overflow: hidden;
        }
        .coach-hero h2 {
          margin: 0; font-size: clamp(42px,5vw,76px);
          line-height: .9; letter-spacing: -.085em;
        }
        .coach-hero p {
          color: rgba(255,255,255,.72); line-height: 1.7;
          max-width: 680px; margin: 18px 0 28px;
        }
        .prompt-box {
          display: flex; gap: 10px;
          padding: 10px; background: rgba(255,255,255,.12);
          border: 1px solid rgba(255,255,255,.16);
          border-radius: 24px; margin-bottom: 18px;
        }
        .prompt-box input {
          background: transparent; border: 0; color: white;
          padding: 12px 10px; width: 100%;
        }
        .prompt-box input::placeholder { color: rgba(255,255,255,.56); }
        .prompt-box .btn {
          background: white; color: #17151c;
          box-shadow: none; white-space: nowrap;
        }
        .coach-answer {
          padding: 20px; border-radius: 26px;
          background: rgba(255,255,255,.11);
          border: 1px solid rgba(255,255,255,.14);
          color: rgba(255,255,255,.86);
          line-height: 1.65; font-weight: 750;
        }
        .suggestion {
          padding: 15px; border-radius: 22px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.06);
          margin-bottom: 12px; font-weight: 850;
          color: var(--muted); cursor: pointer;
          transition: .2s ease;
        }
        [data-theme='dark'] .suggestion {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .suggestion:hover { transform: translateX(3px); }
        .suggestion strong {
          display: block; color: var(--ink);
          margin-bottom: 6px;
        }

        @media (max-width: 1180px) {
          .coach-layout { grid-template-columns: 1fr; }
        }
        @media (max-width: 820px) {
          .prompt-box { display: block; }
          .prompt-box .btn { width: 100%; margin-top: 10px; }
        }
      `}</style>
    </div>
  );
};
