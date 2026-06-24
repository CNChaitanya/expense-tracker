import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, Sparkles, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useExpenses } from '../hooks/useExpenses';
import { useBudgets } from '../hooks/useBudgets';
import { formatCurrencyCompact } from '../lib/currency';
import { fetchAIResponse } from '../services/anthropicService';
import { useNotifications } from '../hooks/useNotification';

interface Message { role: 'assistant' | 'user'; content: string; }

const STARTER_SUGGESTIONS = [
  "Where am I overspending?",
  "How can I save ₹5000 more this month?",
  "Am I on track with my budget?",
  "Give me a savings plan"
];

export const AICoach: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const { expenses, categories } = useExpenses();
  const { categories: budgets } = useBudgets();
  const { addToast } = useNotifications();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const getFinancialSummary = () => {
    const totalSpent = expenses.filter(e => e.type === 'expense').reduce((sum, e) => sum + e.amount, 0);
    const totalIncome = expenses.filter(e => e.type === 'income').reduce((sum, e) => sum + e.amount, 0);
    const topCategories = categories.map(c => ({
      name: c.name,
      spent: expenses.filter(e => e.categoryId === c.id && e.type === 'expense').reduce((sum, e) => sum + e.amount, 0)
    })).sort((a, b) => b.spent - a.spent).slice(0, 3);
    const totalBudget = budgets.reduce((sum, c) => sum + c.budgetAmount, 0);
    const budgetAdherence = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalSpent) / totalIncome) * 100 : 0;
    return `Total spent this month: ${formatCurrencyCompact(totalSpent)}. Total income: ${formatCurrencyCompact(totalIncome)}. Top 3 categories: ${topCategories.map(c => `${c.name} (${formatCurrencyCompact(c.spent)})`).join(', ')}. Budget Adherence: ${budgetAdherence.toFixed(1)}%. Savings Rate: ${savingsRate.toFixed(1)}%. Total transactions: ${expenses.length}.`;
  };

  const handleSend = async (text: string) => {
    if (!text.trim() || loading) return;
    const newMessages = [...messages, { role: 'user', content: text } as Message];
    setMessages(newMessages);
    setInput('');
    setLoading(true);
    try {
      const summary = getFinancialSummary();
      const aiResponse = await fetchAIResponse(newMessages, summary);
      setMessages([...newMessages, { role: 'assistant', content: aiResponse }]);
    } catch (err: any) {
      addToast(err.message, "error");
      setMessages([...newMessages, { role: 'assistant', content: "I'm sorry, I encountered an error. Please check your API key in Settings." }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-200px)] md:h-[calc(100vh-140px)] space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl flex items-center gap-3">
            AI Coach <Sparkles className="text-[var(--brand)]" size={24} />
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">Your personal financial assistant</p>
        </div>
      </header>

      <div className="flex-1 glass-card rounded-2xl overflow-hidden flex flex-col relative">
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar relative z-10">
          <AnimatePresence>
            {messages.length === 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center justify-center h-full text-center space-y-6">
                <div className="w-20 h-20 bg-[var(--brand-muted)] rounded-full flex items-center justify-center">
                  <Bot size={36} className="text-[var(--brand)]" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold mb-2">How can I help you today?</h2>
                  <p className="text-sm text-[var(--text-secondary)] max-w-xs mx-auto">Ask about spending, savings, or financial health.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-md">
                  {STARTER_SUGGESTIONS.map(s => (
                    <button key={s} onClick={() => handleSend(s)} className="p-4 bg-[var(--surface-soft)] border border-[var(--border-color)] rounded-xl text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--brand-muted)] hover:border-[var(--brand)] hover:text-[var(--brand)] transition-all text-left flex items-center justify-between group">
                      {s} <ChevronRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-2xl relative ${m.role === 'user' ? 'bg-gradient-to-r from-[var(--brand)] to-[#8b7aff] text-white rounded-tr-none shadow-lg' : 'glass-card rounded-tl-none'}`}>
                  <p className="text-sm font-medium leading-relaxed">{m.content}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex justify-start">
              <div className="glass-card p-5 rounded-2xl rounded-tl-none flex items-center gap-2">
                <div className="flex gap-1">
                  <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity }} className="w-2 h-2 bg-[var(--brand)] rounded-full" />
                  <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} className="w-2 h-2 bg-[var(--brand)] rounded-full" />
                  <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} className="w-2 h-2 bg-[var(--brand)] rounded-full" />
                </div>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={e => { e.preventDefault(); handleSend(input); }} className="p-4 border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)]/50">
          <div className="relative group max-w-4xl mx-auto">
            <input type="text" placeholder="Message your coach..."
              className="w-full bg-[var(--surface-soft)] border border-[var(--border-color)] rounded-xl pl-5 pr-14 py-3.5 text-sm transition-all focus:border-[var(--brand)] focus:shadow-[0_0_0_3px_var(--brand-glow)] outline-none"
              value={input} onChange={e => setInput(e.target.value)} />
            <button type="submit" disabled={!input.trim() || loading}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2.5 bg-gradient-to-r from-[var(--brand)] to-[#8b7aff] text-white rounded-lg transition-all disabled:opacity-50 hover:scale-105 active:scale-95 shadow-md">
              <Send size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
