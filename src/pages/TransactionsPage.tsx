import React, { useState, useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrencyCompact, formatDate, isAnomaly } from '../lib/currency';
import { GlassPanel } from '../components/design/GlassPanel';
import { Badge } from '../components/design/Badge';

const CATEGORY_EMOJIS: Record<string, string> = {
  Food: '🍽', Transport: '🚌', Shopping: '🛍', Housing: '🏠',
  Entertainment: '🎬', Health: '⚕', Education: '📚', Other: '📦',
  Work: '💼', Internship: '📖', Passive: '💰', Stock: '📈',
  Properties: '🏗',
};

type FilterType = 'all' | 'income' | 'expense' | 'anomalies' | 'recurring';

export const TransactionsPage: React.FC = () => {
  const { expenses, categories } = useExpenses();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const allAmounts = useMemo(() => expenses.map(e => e.amount), [expenses]);

  const filtered = useMemo(() => {
    return expenses.filter(e => {
      const cat = categories.find(c => c.id === e.categoryId);
      const matchesSearch = !search ||
        cat?.name?.toLowerCase().includes(search.toLowerCase()) ||
        e.note?.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === 'all' ? true :
        filter === 'income' ? e.type === 'income' :
        filter === 'expense' ? e.type === 'expense' :
        filter === 'anomalies' ? e.type === 'expense' && isAnomaly(e.amount, allAmounts) :
        filter === 'recurring' ? e.isRecurring : true;
      return matchesSearch && matchesFilter;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [expenses, categories, search, filter, allAmounts]);

  return (
    <div className="page-layout">
      <GlassPanel>
        <div className="toolbar">
          <div className="search">
            <span style={{ opacity: 0.4 }}>⌕</span>
            <input
              placeholder="Search transactions, categories, dates..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="filters">
            {(['all', 'income', 'expense', 'anomalies', 'recurring'] as FilterType[]).map(f => (
              <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Method</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? filtered.map(tx => {
                const cat = categories.find(c => c.id === tx.categoryId);
                const anomaly = tx.type === 'expense' && isAnomaly(tx.amount, allAmounts);
                return (
                  <tr key={tx.id}>
                    <td>
                      {CATEGORY_EMOJIS[cat?.name || ''] || '📦'} {cat?.name || 'Uncategorized'}
                      {anomaly && <Badge variant="warning">Review</Badge>}
                    </td>
                    <td><span className="category-pill">{cat?.name || 'Other'}</span></td>
                    <td>{formatDate(tx.date)}</td>
                    <td>{tx.paymentMethod.toUpperCase()}</td>
                    <td className={tx.type === 'income' ? 'green' : anomaly ? 'red' : ''}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrencyCompact(tx.amount)}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: 40 }}>
                    No transactions found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </GlassPanel>

      <style>{`
        .toolbar {
          display: flex; justify-content: space-between; align-items: center;
          gap: 14px; flex-wrap: wrap; margin-bottom: 16px;
        }
        .search {
          flex: 1; min-width: 220px;
          display: flex; align-items: center; gap: 10px;
          padding: 13px 15px; border-radius: 20px;
          background: #fffdf8;
          border: 1px solid rgba(23,21,28,.07);
        }
        [data-theme='dark'] .search {
          background: rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.07);
        }
        .search input {
          border: 0; outline: 0; background: transparent;
          width: 100%; font-size: 14px; color: var(--ink);
        }
        [data-theme='dark'] .search input { color: var(--ink); }
        .filters { display: flex; gap: 8px; flex-wrap: wrap; }
        .filters button {
          border: 1px solid var(--line);
          background: #f8f3eb; color: var(--muted);
          border-radius: 999px; padding: 11px 13px;
          font-weight: 900; cursor: pointer;
        }
        [data-theme='dark'] .filters button {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.08);
        }
        .filters button.active { background: #17151c; color: white; }
        [data-theme='dark'] .filters button.active { background: rgba(111,99,255,.40); }
        .table-wrap { overflow-x: auto; }
        table { width: 100%; border-collapse: separate; border-spacing: 0 10px; }
        th {
          text-align: left; color: var(--muted);
          text-transform: uppercase; letter-spacing: .12em;
          font-size: 11px; padding: 0 14px 2px;
        }
        td {
          padding: 15px 14px; background: #fffdf8;
          border-top: 1px solid rgba(23,21,28,.06);
          border-bottom: 1px solid rgba(23,21,28,.06);
          font-weight: 800;
        }
        [data-theme='dark'] td {
          background: rgba(30,27,40,.60);
          border-top: 1px solid rgba(255,255,255,.06);
          border-bottom: 1px solid rgba(255,255,255,.06);
        }
        td:first-child {
          border-left: 1px solid rgba(23,21,28,.06);
          border-radius: 20px 0 0 20px;
        }
        [data-theme='dark'] td:first-child {
          border-left: 1px solid rgba(255,255,255,.06);
        }
        td:last-child {
          border-right: 1px solid rgba(23,21,28,.06);
          border-radius: 0 20px 20px 0;
          text-align: right;
        }
        [data-theme='dark'] td:last-child {
          border-right: 1px solid rgba(255,255,255,.06);
        }
        td.green { color: var(--green); }
        td.red { color: var(--red); }
        .category-pill {
          display: inline-flex; padding: 8px 10px; border-radius: 999px;
          background: #f0ebe3; color: var(--muted);
          font-size: 12px; font-weight: 950;
        }
        [data-theme='dark'] .category-pill {
          background: rgba(30,27,40,.80);
          color: var(--muted);
        }

        @media (max-width: 820px) {
          .toolbar { display: block; }
          .filters { margin-top: 10px; }
          .table-wrap { overflow-x: auto; }
          table { min-width: 700px; }
        }
      `}</style>
    </div>
  );
};
