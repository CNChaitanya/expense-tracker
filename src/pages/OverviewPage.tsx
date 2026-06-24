import React, { useMemo } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { formatCurrencyCompact, isAnomaly } from '../lib/currency';
import { GlassPanel } from '../components/design/GlassPanel';
import { PanelTitle } from '../components/design/PanelTitle';
import { MetricCard } from '../components/design/MetricCard';
import { Badge } from '../components/design/Badge';
import { formatDate } from '../lib/currency';

const CATEGORY_EMOJIS: Record<string, string> = {
  Food: '🍽', Transport: '🚌', Shopping: '🛍', Housing: '🏠',
  Entertainment: '🎬', Health: '⚕', Education: '📚', Other: '📦',
  Work: '💼', Internship: '📖', Passive: '💰', Stock: '📈',
  Properties: '🏗', Subscription: '🔄',
};

const CATEGORY_COLORS: Record<string, string> = {
  Food: 'var(--violet)', Transport: 'var(--teal)', Entertainment: 'var(--orange)',
  Shopping: '#e9616c', Housing: '#4f9cff', Health: '#38b87a',
  Education: '#9b7cff', Other: '#bdb4a8',
};

export const OverviewPage: React.FC = () => {
  const { expenses, categories } = useExpenses();
  const { categories: budgetCats } = useBudgets();

  const totals = useMemo(() => {
    const spent = expenses.filter(e => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const income = expenses.filter(e => e.type === 'income').reduce((s, e) => s + e.amount, 0);
    return { spent, income, balance: income - spent };
  }, [expenses]);

  const savingsRate = totals.income > 0 ? Math.round(((totals.income - totals.spent) / totals.income) * 100) : 0;

  const allAmounts = useMemo(() => expenses.map(e => e.amount), [expenses]);
  const anomalies = useMemo(() => expenses.filter(e => e.type === 'expense' && isAnomaly(e.amount, allAmounts)), [expenses, allAmounts]);

  const categoryTotals = useMemo(() => {
    const map = new Map<string, number>();
    expenses.filter(e => e.type === 'expense').forEach(e => {
      map.set(e.categoryId, (map.get(e.categoryId) || 0) + e.amount);
    });
    const totalSpent = totals.spent || 1;
    return Array.from(map.entries())
      .map(([catId, amt]) => ({
        catId, amount: amt,
        category: categories.find(c => c.id === catId),
        percent: Math.round((amt / totalSpent) * 100),
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses, categories, totals.spent]);

  const recentTransactions = useMemo(() =>
    [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 4),
    [expenses]
  );

  const budgetsWithSpend = useMemo(() => {
    return budgetCats
      .filter(c => c.budgetAmount > 0 && c.type === 'expense')
      .map(cat => {
        const spent = expenses
          .filter(e => e.categoryId === cat.id && e.type === 'expense')
          .reduce((s, e) => s + e.amount, 0);
        return { ...cat, spent, percent: cat.budgetAmount > 0 ? Math.round((spent / cat.budgetAmount) * 100) : 0 };
      })
      .slice(0, 3);
  }, [budgetCats, expenses]);

  const score = Math.min(100, Math.max(0, savingsRate + Math.round((totals.income / 10000))));

  const getCategoryEmoji = (catName: string) => CATEGORY_EMOJIS[catName] || '📦';

  return (
    <>
      <div className="overview-grid">
        <div className="hero-balance">
          <div className="hero-content">
            <div className="balance-top">
              <span>Available balance</span>
              {savingsRate > 0 && <span className="status">+{savingsRate}% savings rate</span>}
            </div>
            <div className="balance-number">{formatCurrencyCompact(totals.balance)}</div>
            <p>
              {totals.balance > 0
                ? `You are on track this month. ${anomalies.length > 0 ? `${anomalies.length} anomaly${anomalies.length > 1 ? 'ies' : ''} need${anomalies.length === 1 ? 's' : ''} review.` : 'All spending looks normal.'}`
                : 'Track your expenses to get a clearer picture of your finances.'}
            </p>
            <div className="balance-meta">
              <div className="balance-tile">
                <small>Income</small>
                <strong>{formatCurrencyCompact(totals.income)}</strong>
              </div>
              <div className="balance-tile">
                <small>Spent</small>
                <strong>{formatCurrencyCompact(totals.spent)}</strong>
              </div>
              <div className="balance-tile">
                <small>Saved</small>
                <strong>{formatCurrencyCompact(totals.balance > 0 ? totals.balance : 0)}</strong>
              </div>
            </div>
          </div>
        </div>

        <GlassPanel className="min-h-[360px]">
          <PanelTitle title="Financial health" subtitle="Live" />
          <div className="score-wrap" style={{
            background: `conic-gradient(var(--violet) 0 ${score}%, #e7ded2 ${score}% 100%)`
          }}>
            <div className="score-inner">{score}</div>
          </div>
          <div className="coach-mini">
            <b>AI insight:</b> {totals.spent > 0
              ? `Set a daily spending cap and review ${anomalies.length > 0 ? `${anomalies.length} unusual expense${anomalies.length > 1 ? 's' : ''}` : 'your budget'} to protect your savings rate.`
              : 'Add some transactions to get AI insights.'}
          </div>
        </GlassPanel>
      </div>

      <div className="stats-grid">
        <MetricCard
          icon="₹"
          label="Total spent"
          value={formatCurrencyCompact(totals.spent)}
          trend={totals.spent > 0 ? `${Math.round((totals.spent / (totals.income || 1)) * 100)}% of income` : 'No spending yet'}
          trendColor="orange"
        />
        <MetricCard
          icon="↗"
          label="Total income"
          value={formatCurrencyCompact(totals.income)}
          trend="Stable monthly inflow"
          trendColor="green"
        />
        <MetricCard
          icon="◆"
          label="Savings rate"
          value={`${savingsRate}%`}
          trend={savingsRate > 0 ? `${savingsRate}% saved this month` : 'Track income to calculate'}
          trendColor={savingsRate > 15 ? 'green' : 'orange'}
        />
        <MetricCard
          icon="!"
          label="Anomalies"
          value={anomalies.length}
          trend={anomalies.length > 0 ? 'Suspicious large expense found' : 'All clear'}
          trendColor={anomalies.length > 0 ? 'red' : 'green'}
        />
      </div>

      <div className="content-grid">
        <GlassPanel className="chart-card">
          <PanelTitle title="Cashflow" subtitle="30D" />
          <div className="area-chart" />
        </GlassPanel>

        <GlassPanel>
          <PanelTitle title="Spending split" subtitle={new Date().toLocaleDateString('en-IN', { month: 'short' })} />
          <div className="donut-section">
            <div className="donut">
              <div className="donut-center">{formatCurrencyCompact(totals.spent)}</div>
            </div>
            <div className="legend">
              {categoryTotals.slice(0, 4).map((ct, i) => (
                <div key={ct.catId} className="legend-row">
                  <span className="legend-left">
                    <i className="sw" style={{
                      background: Object.values(CATEGORY_COLORS)[i] || '#bdb4a8'
                    }} />
                    {ct.category?.name || 'Other'}
                  </span>
                  <b>{ct.percent}%</b>
                </div>
              ))}
              {categoryTotals.length === 0 && (
                <div className="legend-row">
                  <span className="legend-left"><i className="sw" style={{ background: '#bdb4a8' }} />No data</span>
                  <b>—</b>
                </div>
              )}
            </div>
          </div>
        </GlassPanel>
      </div>

      <div className="content-grid">
        <GlassPanel>
          <PanelTitle title="Recent transactions" subtitle="Live" />
          <div className="tx-list">
            {recentTransactions.length > 0 ? recentTransactions.map(tx => {
              const cat = categories.find(c => c.id === tx.categoryId);
              return (
                <div key={tx.id} className="tx">
                  <div className="tx-icon">{getCategoryEmoji(cat?.name || '')}</div>
                  <div>
                    <strong>
                      {cat?.name || 'Uncategorized'}
                      {isAnomaly(tx.amount, allAmounts) && <Badge variant="warning">Review</Badge>}
                    </strong>
                    <small>{formatDate(tx.date)}</small>
                  </div>
                  <div className={`tx-amount ${tx.type === 'income' ? 'green' : ''} ${isAnomaly(tx.amount, allAmounts) ? 'red' : ''}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrencyCompact(tx.amount)}
                  </div>
                </div>
              );
            }) : (
              <div className="tx"><div className="tx-icon">📦</div><div><strong>No transactions yet</strong><small>Add your first transaction to get started</small></div></div>
            )}
          </div>
        </GlassPanel>

        <GlassPanel>
          <PanelTitle title="Budget guardrails" subtitle={`${budgetsWithSpend.length} active`} />
          {budgetsWithSpend.length > 0 ? budgetsWithSpend.map(b => (
            <div key={b.id} className="budget-item">
              <div className="budget-top">
                <span>{b.name}</span>
                <span>{formatCurrencyCompact(b.spent)} / {formatCurrencyCompact(b.budgetAmount)}</span>
              </div>
              <div className="bar"><i style={{
                width: `${Math.min(b.percent, 100)}%`,
                background: b.percent >= 100
                  ? 'linear-gradient(90deg,var(--orange),var(--red))'
                  : undefined
              }} /></div>
            </div>
          )) : (
            <div className="budget-item">
              <div className="budget-top"><span>Set budgets</span><span>—</span></div>
              <div className="bar"><i style={{ width: '0%' }} /></div>
              <p style={{ color: 'var(--muted)', fontSize: 13, fontWeight: 750, marginTop: 8 }}>
                Set category budgets to see guardrails here.
              </p>
            </div>
          )}
        </GlassPanel>
      </div>

      <style>{`
        .overview-grid {
          display: grid;
          grid-template-columns: minmax(0,1.18fr) minmax(360px,.82fr);
          gap: 18px;
        }
        .hero-balance {
          min-height: 360px;
          border-radius: 42px;
          padding: 28px;
          color: white;
          background:
            radial-gradient(circle at 85% 10%, rgba(33,207,194,.40), transparent 34%),
            radial-gradient(circle at 12% 0%, rgba(111,99,255,.54), transparent 40%),
            linear-gradient(135deg,#17151c,#292339);
          box-shadow: 0 42px 100px rgba(38,31,58,.18);
          overflow: hidden;
          position: relative;
        }
        .hero-balance::after {
          content: "";
          position: absolute;
          width: 520px; height: 520px; border-radius: 50%;
          right: -240px; bottom: -330px;
          background: rgba(255,255,255,.12);
        }
        .hero-content { position: relative; z-index: 1; }
        .balance-top {
          display: flex; justify-content: space-between; gap: 16px; align-items: flex-start;
        }
        .balance-top span {
          color: rgba(255,255,255,.65); text-transform: uppercase;
          letter-spacing: .14em; font-size: 12px; font-weight: 950;
        }
        .balance-top .status {
          text-transform: none; letter-spacing: 0;
          color: #a8fff6;
          background: rgba(33,207,194,.12);
          border: 1px solid rgba(33,207,194,.18);
          padding: 9px 12px; border-radius: 999px;
        }
        .balance-number {
          font-size: clamp(56px, 7vw, 112px);
          line-height: .86; letter-spacing: -.095em;
          font-weight: 980; margin: 44px 0 12px;
        }
        .hero-balance p {
          margin: 0; max-width: 570px;
          color: rgba(255,255,255,.70); line-height: 1.7;
        }
        .balance-meta {
          margin-top: 32px;
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 12px; max-width: 720px;
        }
        .balance-tile {
          padding: 15px; border-radius: 22px;
          background: rgba(255,255,255,.10);
          border: 1px solid rgba(255,255,255,.12);
          backdrop-filter: blur(12px);
        }
        .balance-tile small {
          color: rgba(255,255,255,.55); text-transform: uppercase;
          letter-spacing: .13em; font-size: 10px; font-weight: 950;
        }
        .balance-tile strong {
          display: block; margin-top: 8px;
          font-size: 22px; letter-spacing: -.05em;
        }
        .score-wrap {
          width: 190px; height: 190px; border-radius: 50%;
          margin: 22px auto; position: relative;
          box-shadow: 0 28px 70px rgba(111,99,255,.16);
        }
        .score-inner {
          position: absolute; inset: 28px; border-radius: 50%;
          display: grid; place-items: center;
          background: var(--cream);
          font-size: 52px; letter-spacing: -.07em; font-weight: 980;
          color: var(--ink);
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
        .coach-mini b { color: var(--ink); }
        .stats-grid {
          margin-top: 18px;
          display: grid;
          grid-template-columns: repeat(4,1fr);
          gap: 14px;
        }
        .content-grid {
          margin-top: 18px;
          display: grid;
          grid-template-columns: minmax(0,1.15fr) minmax(350px,.85fr);
          gap: 18px;
        }
        .chart-card { min-height: 380px; }
        .area-chart {
          height: 265px; border-radius: 26px;
          background:
            linear-gradient(rgba(23,21,28,.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(23,21,28,.04) 1px, transparent 1px),
            #fffdf8;
          background-size: 100% 53px, 60px 100%;
          border: 1px solid rgba(23,21,28,.06);
          position: relative; overflow: hidden; margin-top: 18px;
        }
        [data-theme='dark'] .area-chart {
          background:
            linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.04) 1px, transparent 1px),
            rgba(30,27,40,.60);
          border: 1px solid rgba(255,255,255,.06);
        }
        .area-chart::before {
          content: "";
          position: absolute; inset: 26px 18px 18px;
          background: linear-gradient(180deg,rgba(111,99,255,.30),rgba(33,207,194,.08));
          clip-path: polygon(0 70%,7% 58%,15% 64%,22% 43%,30% 54%,38% 26%,47% 38%,55% 20%,63% 31%,72% 16%,80% 35%,90% 25%,100% 36%,100% 100%,0 100%);
          animation: chartIn .8s ease both;
        }
        .area-chart::after {
          content: "";
          position: absolute; left: 18px; right: 18px; top: 42%;
          height: 3px; border-radius: 999px;
          background: linear-gradient(90deg,var(--violet),var(--teal));
          transform: rotate(-6deg); opacity: .9;
          box-shadow: 0 12px 28px rgba(111,99,255,.20);
        }
        @keyframes chartIn {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .donut-section {
          display: grid;
          grid-template-columns: 190px 1fr;
          gap: 18px; align-items: center; min-height: 265px;
        }
        .donut {
          width: 180px; height: 180px; border-radius: 50%;
          background: conic-gradient(var(--violet) 0 34%,var(--teal) 34% 57%,var(--orange) 57% 78%,#e3dacf 78% 100%);
          position: relative;
          box-shadow: 0 24px 58px rgba(111,99,255,.14);
          margin: auto;
        }
        [data-theme='dark'] .donut {
          background: conic-gradient(var(--violet) 0 34%,var(--teal) 34% 57%,var(--orange) 57% 78%,rgba(255,255,255,.08) 78% 100%);
        }
        .donut-center {
          position: absolute; inset: 28px; border-radius: 50%;
          display: grid; place-items: center;
          background: var(--cream);
          font-weight: 980; letter-spacing: -.05em; font-size: 28px;
          color: var(--ink);
        }
        .legend { display: grid; gap: 10px; }
        .legend-row {
          display: flex; justify-content: space-between; align-items: center; gap: 10px;
          padding: 12px 13px; border-radius: 18px;
          background: #f8f3eb;
          border: 1px solid rgba(23,21,28,.06);
          font-weight: 850;
        }
        [data-theme='dark'] .legend-row {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.06);
        }
        .legend-left { display: flex; align-items: center; gap: 9px; color: var(--muted); }
        .sw { width: 10px; height: 10px; border-radius: 50%; flex: 0 0 auto; }
        .tx-list { display: grid; gap: 10px; }
        .tx {
          display: grid;
          grid-template-columns: 46px minmax(0,1fr) auto;
          gap: 13px; align-items: center;
          padding: 13px; border-radius: 22px;
          background: #f8f3eb;
          border: 1px solid rgba(23,21,28,.05);
          transition: .22s ease;
        }
        [data-theme='dark'] .tx {
          background: rgba(30,27,40,.80);
          border: 1px solid rgba(255,255,255,.06);
        }
        .tx:hover { background: white; transform: translateX(3px); }
        [data-theme='dark'] .tx:hover { background: rgba(40,36,52,.80); }
        .tx-icon {
          width: 46px; height: 46px; border-radius: 17px;
          display: grid; place-items: center;
          background: white;
          box-shadow: 0 10px 20px rgba(38,31,58,.06);
        }
        [data-theme='dark'] .tx-icon {
          background: rgba(30,27,40,.90);
        }
        .tx strong {
          display: block; white-space: nowrap;
          overflow: hidden; text-overflow: ellipsis;
        }
        .tx small { color: var(--muted); font-weight: 750; }
        .tx-amount {
          font-weight: 950; letter-spacing: -.03em; white-space: nowrap;
        }
        .tx-amount.green { color: var(--green); }
        .tx-amount.red { color: var(--red); }
        .budget-item { margin-top: 14px; }
        .budget-item:first-child { margin-top: 0; }
        .budget-top {
          display: flex; justify-content: space-between; align-items: center;
          font-weight: 850; font-size: 14px; margin-bottom: 8px;
        }
        .budget-top span:last-child { color: var(--muted); font-size: 13px; }
        .bar { height: 8px; border-radius: 999px; background: #e9e1d6; overflow: hidden; }
        [data-theme='dark'] .bar { background: rgba(255,255,255,.08); }
        .bar i {
          display: block; height: 100%; border-radius: 999px;
          background: linear-gradient(90deg,var(--violet),var(--teal));
          transition: width .5s ease;
        }

        @media (max-width: 1180px) {
          .overview-grid { grid-template-columns: 1fr; }
          .content-grid { grid-template-columns: 1fr; }
          .stats-grid { grid-template-columns: repeat(2,1fr); }
        }
        @media (max-width: 820px) {
          .stats-grid { grid-template-columns: 1fr; }
          .donut-section { grid-template-columns: 1fr; }
          .balance-number { font-size: 60px; }
          .balance-meta { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
};
