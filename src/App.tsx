import { useState, useEffect } from 'react';
import { ThemeProvider } from './store/ThemeContext';
import { Layout } from './components/Layout';
import type { Page } from './components/Layout';
import { useDatabase } from './hooks/useDatabase';
import { useExpenses } from './hooks/useExpenses';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { SummaryCards } from './components/SummaryCards';
import { CategoryChart } from './components/CategoryChart';
import { BudgetMonitor } from './components/BudgetMonitor';
import { TrendChart } from './components/TrendChart';
import { Settings } from './components/Settings';
import { Plus, Clock, ChevronRight } from 'lucide-react';
import { DashboardSkeleton } from './components/Skeleton';
import { useNotifications } from './hooks/useNotification';
import { ToastContainer } from './components/ToastContainer';
import { ExpenseHeatmap } from './components/ExpenseHeatmap';
import { StreakCounter } from './components/StreakCounter';
import { SmartInsights } from './components/SmartInsights';
import { MonthlyReportCard } from './components/MonthlyReportCard';
import { GlobalSearch } from './components/GlobalSearch';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { AICoach } from './components/AICoach';
import { SavingsGoals } from './pages/SavingsGoals';
import { FinancialHealthScore } from './components/FinancialHealthScore';
import { SubscriptionTracker } from './pages/Subscriptions';
import { BillSplitter } from './components/BillSplitter';
import { FinancialCalendar } from './pages/FinancialCalendar';
import { TransactionTimeline } from './pages/TransactionTimeline';
import { CurrencyConverter } from './components/CurrencyConverter';
import { Login } from './pages/Login';
import { motion, AnimatePresence } from 'framer-motion';

import { Onboarding } from './components/Onboarding';

function Dashboard() {
  const { expenses } = useExpenses();

  const totals = expenses.reduce((acc, curr) => {
    if (curr.type === 'expense') acc.spent += curr.amount;
    else acc.income += curr.amount;
    return acc;
  }, { spent: 0, income: 0 });

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
             <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Overview</h1>
             <StreakCounter />
          </div>
          <p className="text-sm text-[var(--text-secondary)]">Track spending, budgets, and cash flow without the noise.</p>
        </div>
        <div className="surface-card rounded-2xl px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
           <SmartInsights />
           <SummaryCards spent={totals.spent} income={totals.income} />
        </div>
        <div className="space-y-8">
           <FinancialHealthScore />
           <MonthlyReportCard />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div>
           <TrendChart />
        </div>
        <div className="grid grid-cols-1 gap-8">
           <CategoryChart />
           <BudgetMonitor />
        </div>
      </div>

      <div>
         <ExpenseHeatmap />
      </div>

      <div className="flex justify-between items-center px-2">
         <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            Recent Activity <ChevronRight className="text-primary-start" />
         </h2>
      </div>
      <ExpenseList />
    </div>
  );
}

function AppContent() {
  const [currentPage, setCurrentPage] = useState<Page>('dash');
  const [showForm, setShowForm] = useState(false);
  const [editExpenseId, setEditExpenseId] = useState<string | null>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  
  const { isReady, error } = useDatabase();
  const { toasts } = useNotifications();

  useEffect(() => {
    const user = localStorage.getItem('exp-auth-user');
    setIsAuthenticated(!!user);
    if (user && !localStorage.getItem('exp-onboarding-done')) {
      setShowOnboarding(true);
    }
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem('exp-onboarding-done', 'true');
    setShowOnboarding(false);
  };

  useGlobalShortcuts(
    () => { setEditExpenseId(null); setShowForm(true); },
    () => setShowSearch(true),
    (page) => setCurrentPage(page as Page),
    () => { setShowForm(false); setShowSearch(false); setEditExpenseId(null); }
  );

  const handleEditExpense = (id: string) => {
    setEditExpenseId(id);
    setShowForm(true);
  };

  if (isAuthenticated === false) {
    return <Login />;
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--bg-color)] p-8 text-center font-semibold text-red-500">
        Error initializing database: {error.message}
      </div>
    );
  }

  if (!isReady || isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[var(--bg-color)]">
        <Layout currentPage={currentPage} onPageChange={setCurrentPage}>
          <DashboardSkeleton />
        </Layout>
      </div>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dash': return <Dashboard />;
      case 'expenses': return (
        <div className="space-y-8">
           <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Transactions</h1>
                <p className="text-sm text-[var(--text-secondary)]">Search, edit, and understand every movement of money.</p>
              </div>
              <div className="surface-card flex gap-1 rounded-2xl p-1">
                 <button onClick={() => setCurrentPage('expenses')} className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${currentPage === 'expenses' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>List</button>
                 <button onClick={() => setCurrentPage('timeline')} className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${(currentPage as string) === 'timeline' ? 'bg-[var(--brand)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>Timeline</button>
              </div>
           </div>
           <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-3">
                 <ExpenseList onEdit={handleEditExpense} />
              </div>
              <div className="space-y-6">
                 <button 
                  onClick={() => setCurrentPage('splitter')}
                  className="surface-card card-hover flex w-full flex-col items-center gap-4 rounded-3xl p-8 text-center"
                 >
                    <div className="rounded-2xl bg-[var(--brand-muted)] p-4 text-[var(--brand)]">
                       <Plus className="text-primary-start rotate-45" size={28} />
                    </div>
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-secondary)]">Bill Splitter</span>
                 </button>
              </div>
           </div>
        </div>
      );
      case 'timeline': return <TransactionTimeline />;
      case 'budgets': return (
        <div className="space-y-8">
           <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Financial Hub</h1>
                <p className="text-sm text-[var(--text-secondary)]">Budgets, recurring spend, and practical guidance.</p>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => setCurrentPage('subscriptions')} className="surface-card rounded-2xl px-5 py-3 text-xs font-semibold text-[var(--brand)] transition-colors hover:bg-[var(--brand-muted)]">Subscriptions</button>
                 <button onClick={() => setCurrentPage('coach')} className="surface-card rounded-2xl px-5 py-3 text-xs font-semibold text-[var(--brand)] transition-colors hover:bg-[var(--brand-muted)]">Coach</button>
              </div>
           </div>
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                 <BudgetMonitor />
                 <FinancialCalendar />
              </div>
              <div className="space-y-8">
                 <FinancialHealthScore />
                 <ExpenseHeatmap />
              </div>
           </div>
        </div>
      );
      case 'settings': return <Settings />;
      case 'coach': return <AICoach />;
      case 'goals': return <SavingsGoals />;
      case 'subscriptions': return <SubscriptionTracker />;
      case 'splitter': return <BillSplitter onClose={() => setCurrentPage('expenses')} />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout currentPage={['subscriptions', 'coach'].includes(currentPage) ? 'budgets' : currentPage === 'splitter' || currentPage === 'timeline' ? 'expenses' : currentPage} onPageChange={setCurrentPage}>
      <ToastContainer toasts={toasts} />
      
      <AnimatePresence>
         {showOnboarding && <Onboarding onComplete={completeOnboarding} />}
      </AnimatePresence>

      <AnimatePresence mode="wait">
         <motion.div 
           key={currentPage}
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           exit={{ opacity: 0, y: -20 }}
           transition={{ duration: 0.18, ease: 'easeOut' }}
           className="h-full"
         >
            {renderPage()}
         </motion.div>
      </AnimatePresence>

      <CurrencyConverter />

      <div className="fixed bottom-6 right-5 z-40 flex flex-col gap-3 md:bottom-8 md:right-8">
         <button 
           onClick={() => setCurrentPage('timeline')}
           className="surface-card card-hover rounded-2xl p-4 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
           title="Timeline"
         >
            <Clock size={24} />
         </button>
         <button 
           onClick={() => { setEditExpenseId(null); setShowForm(true); }}
           className="rounded-full bg-[var(--brand)] p-5 text-white shadow-xl shadow-black/20 transition-transform duration-150 hover:scale-[1.03] active:scale-95"
           aria-label="Add transaction"
         >
           <Plus size={32} strokeWidth={2.5} className={`transition-transform duration-200 ${showForm ? 'rotate-45' : ''}`} />
         </button>
      </div>

      <AnimatePresence>
         {showForm && (
           <ExpenseForm 
             onClose={() => { setShowForm(false); setEditExpenseId(null); }} 
             editExpenseId={editExpenseId} 
           />
         )}
         {showSearch && (
           <GlobalSearch 
             onClose={() => setShowSearch(false)} 
             onNavigate={(p) => setCurrentPage(p as Page)} 
           />
         )}
      </AnimatePresence>
    </Layout>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
