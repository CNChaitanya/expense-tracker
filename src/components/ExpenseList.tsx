import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { formatCurrencyCompact } from '../lib/currency';
import { Trash2, ShoppingBag, Utensils, Bus, Home, Film, HelpCircle, Edit2, Copy, Filter, X, Search } from 'lucide-react';
import { playSound } from '../lib/sounds';
import { EmptyWallet } from './EmptyStates';
import { motion } from 'framer-motion';
import { containerVariants, itemVariants } from '../lib/animations';
import { Lightbox } from './visual/Lightbox';
import { parseMarkdown } from '../lib/markdown';

const ICON_MAP: Record<string, any> = { Utensils, Bus, ShoppingBag, Home, Film };

const MOOD_MAP: Record<string, string> = { happy: '😊', neutral: '😐', regret: '😔', excited: '🤩', stressed: '😤' };

interface ExpenseListProps { onEdit?: (id: string) => void; }

export const ExpenseList: React.FC<ExpenseListProps> = ({ onEdit }) => {
  const { expenses, categories, deleteExpense, duplicateExpense } = useExpenses();
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const getCategory = (id: string) => categories.find(c => c.id === id);

  const handleDelete = (id: string) => {
    if (confirm('Delete this transaction?')) { playSound('delete'); deleteExpense(id); }
  };

  const handleDuplicate = (id: string) => { duplicateExpense(id); playSound('success'); };

  const filteredExpenses = expenses.filter(e => {
    const matchesCategory = !filterCategory || e.categoryId === filterCategory;
    const catName = getCategory(e.categoryId)?.name || '';
    const matchesSearch = !searchQuery ||
      e.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      catName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (expenses.length === 0) {
    return (
      <div className="glass-card min-h-[300px] flex items-center justify-center">
        <EmptyWallet />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* filter bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between glass-card px-5 py-4">
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto no-scrollbar pb-2 md:pb-0">
          <Filter size={14} className="text-[var(--text-muted)] shrink-0" />
          <button onClick={() => setFilterCategory(null)} className={`px-4 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all shrink-0 ${!filterCategory ? 'bg-[var(--brand)] text-white shadow-sm' : 'bg-[var(--surface-soft)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'}`}>All</button>
          {categories.map(cat => (
            <button key={cat.id} onClick={() => setFilterCategory(cat.id)} className={`px-4 py-1.5 rounded-lg text-[10px] font-semibold uppercase tracking-wider transition-all shrink-0 ${filterCategory === cat.id ? 'bg-[var(--brand)] text-white shadow-sm' : 'bg-[var(--surface-soft)] text-[var(--text-muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'}`}>{cat.name}</button>
          ))}
        </div>
        <div className="relative w-full md:w-64">
          <input type="text" placeholder="Search..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--surface-soft)] border border-[var(--border-color)] rounded-lg px-4 py-2 text-sm outline-none focus:border-[var(--brand)] transition-colors placeholder:text-[var(--text-muted)]" />
          {searchQuery ? (
            <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"><X size={14} /></button>
          ) : <Search size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />}
        </div>
      </div>

      <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-3">
        {filteredExpenses.map((expense) => {
          const category = getCategory(expense.categoryId);
          const Icon = category ? ICON_MAP[category.icon] || HelpCircle : HelpCircle;

          return (
            <motion.div key={expense.id} variants={itemVariants}
              className="glass-card px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between group relative"
            >
              <div className="flex items-start gap-4 w-full sm:w-auto">
                <div className={`p-3 rounded-xl bg-[var(--surface-soft)] ${category?.color || 'text-[var(--text-muted)]'}`}>
                  <Icon size={20} className="group-hover:scale-110 transition-transform" />
                  {expense.mood && <span className="absolute -top-1 -right-1 text-sm">{MOOD_MAP[expense.mood]}</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm flex items-center gap-2">
                    {category?.name || 'Uncategorized'}
                    {expense.isRecurring && <span className="text-[9px] bg-[var(--brand-muted)] text-[var(--brand)] px-2 py-0.5 rounded-full font-semibold uppercase tracking-wider">Recurring</span>}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] font-medium flex items-center gap-2 mt-0.5">
                    {new Date(expense.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} · {expense.paymentMethod}
                  </div>
                  {expense.note && (
                    <div className="mt-2 p-3 bg-[var(--surface-soft)] rounded-xl border border-[var(--border-subtle)] max-w-md text-xs text-[var(--text-secondary)]">
                      {parseMarkdown(expense.note)}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end mt-3 sm:mt-0 sm:ml-4 sm:pl-4 sm:border-l border-[var(--border-subtle)]">
                <span className={`text-lg font-bold tabular-nums ${expense.type === 'expense' ? 'text-[var(--danger)]' : 'text-[var(--success)]'}`}>
                  {expense.type === 'expense' ? '-' : '+'}{formatCurrencyCompact(expense.amount)}
                </span>
                <div className="flex gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                  <button onClick={() => handleDuplicate(expense.id)} className="p-2 text-[var(--text-muted)] hover:text-[var(--brand)] bg-[var(--surface-soft)] rounded-lg transition-colors"><Copy size={14} /></button>
                  <button onClick={() => onEdit?.(expense.id)} className="p-2 text-[var(--text-muted)] hover:text-[var(--brand)] bg-[var(--surface-soft)] rounded-lg transition-colors"><Edit2 size={14} /></button>
                  <button onClick={() => handleDelete(expense.id)} className="p-2 text-[var(--text-muted)] hover:text-[var(--danger)] bg-[var(--surface-soft)] rounded-lg transition-colors"><Trash2 size={14} /></button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {filteredExpenses.length === 0 && (
          <div className="py-16 text-center text-[var(--text-muted)] flex flex-col items-center gap-3">
            <Search size={32} className="opacity-30" />
            <p className="text-sm font-medium">No transactions match your filters</p>
          </div>
        )}
      </motion.div>

      {selectedReceipt && <Lightbox image={selectedReceipt} onClose={() => setSelectedReceipt(null)} />}
    </div>
  );
};
