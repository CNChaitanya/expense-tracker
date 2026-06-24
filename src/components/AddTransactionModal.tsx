import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useNotifications } from '../hooks/useNotification';
import { playSound } from '../lib/sounds';

interface Props {
  onClose: () => void;
}

export const AddTransactionModal: React.FC<Props> = ({ onClose }) => {
  const { categories, addExpense } = useExpenses();
  const { addToast } = useNotifications();

  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!Number.isFinite(amt) || amt <= 0) {
      addToast('Enter a valid amount.', 'error');
      return;
    }
    if (!categoryId) {
      addToast('Select a category.', 'error');
      return;
    }

    try {
      await addExpense({
        amount: Math.round(amt * 100),
        categoryId,
        date: new Date(date),
        note: note.trim(),
        paymentMethod: 'upi',
        type,
        isRecurring: false,
        tags: type,
      });
      playSound('add');
      addToast('Transaction saved.', 'success');
      onClose();
    } catch {
      addToast('Failed to save.', 'error');
    }
  };

  return (
    <>
      <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()} />
      <div className="modal-card-static">
        <div className="modal-head">
          <div>
            <h3>Add transaction</h3>
            <p>Quickly log a new income or expense.</p>
          </div>
          <button className="close" onClick={onClose}>×</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-row">
              <label>Type</label>
              <select value={type} onChange={e => { setType(e.target.value as any); setCategoryId(''); }}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div className="form-row">
              <label>Amount</label>
              <input placeholder="₹0" value={amount} onChange={e => setAmount(e.target.value)} type="number" step="0.01" />
            </div>
            <div className="form-row">
              <label>Category</label>
              <select value={categoryId} onChange={e => setCategoryId(e.target.value)}>
                <option value="">Select...</option>
                {categories.filter(c => c.type === type).map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="form-row">
              <label>Date</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="form-row full">
              <label>Note</label>
              <textarea placeholder="Add a short note..." value={note} onChange={e => setNote(e.target.value)} />
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn">Save Transaction</button>
          </div>
        </form>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed; inset: 0; z-index: 100;
          display: grid; place-items: center; padding: 20px;
          background: rgba(23,21,28,.28);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
        }
        .modal-card-static {
          position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
          z-index: 101;
          width: min(560px, calc(100% - 30px));
          border-radius: 34px;
          background: rgba(255,255,255,.92);
          border: 1px solid rgba(255,255,255,.95);
          box-shadow: 0 44px 110px rgba(38,31,58,.22);
          padding: 22px;
          animation: modalIn .3s ease both;
        }
        [data-theme='dark'] .modal-card-static {
          background: rgba(30,27,40,.92);
          border: 1px solid rgba(255,255,255,.10);
        }
        @keyframes modalIn {
          from { opacity: 0; transform: translate(-50%, -50%) translateY(14px) scale(.96); }
          to { opacity: 1; transform: translate(-50%, -50%) translateY(0) scale(1); }
        }
        .modal-head {
          display: flex; justify-content: space-between; gap: 12px; align-items: flex-start; margin-bottom: 18px;
        }
        .modal-head h3 { margin: 0 0 6px; font-size: 30px; letter-spacing: -.06em; }
        .modal-head p { margin: 0; color: var(--muted); font-weight: 750; }
        .close {
          width: 40px; height: 40px; border-radius: 15px;
          border: 1px solid var(--line);
          background: #fffdf8; cursor: pointer; font-weight: 950; color: var(--muted);
        }
        [data-theme='dark'] .close {
          background: rgba(30,27,40,.80);
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 13px;
        }
        .form-grid .full { grid-column: 1 / -1; }
        .form-row { display: grid; gap: 8px; }
        label {
          color: var(--muted); font-size: 12px;
          text-transform: uppercase; letter-spacing: .13em; font-weight: 950;
        }
        input, select, textarea {
          width: 100%; border: 1px solid rgba(23,21,28,.08);
          border-radius: 18px; background: #fffdf8;
          color: var(--ink); padding: 14px 15px;
          font-weight: 750; outline: 0;
        }
        [data-theme='dark'] input, [data-theme='dark'] select, [data-theme='dark'] textarea {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.08);
        }
        textarea { min-height: 110px; resize: vertical; }
        .modal-actions {
          display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;
        }
        .btn, .ghost {
          border: 0; border-radius: 999px; padding: 13px 16px;
          font-weight: 950; cursor: pointer;
          transition: .25s ease; font-family: inherit;
        }
        .btn {
          color: white;
          background: linear-gradient(135deg,#17151c,#5146ff);
          box-shadow: 0 18px 38px rgba(81,70,255,.22);
        }
        .ghost {
          color: var(--ink);
          background: rgba(255,255,255,.72);
          border: 1px solid rgba(23,21,28,.08);
        }
        [data-theme='dark'] .ghost {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.08);
        }
        .btn:hover, .ghost:hover { transform: translateY(-2px); }
      `}</style>
    </>
  );
};
