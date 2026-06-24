import React, { useEffect, useState } from 'react';
import {
  Banknote,
  BookOpen,
  Briefcase,
  Building2,
  Bus,
  Check,
  CircleDollarSign,
  CreditCard,
  Film,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Home,
  Landmark,
  ReceiptText,
  ShoppingBag,
  Smartphone,
  Tag,
  TrendingUp,
  Utensils,
  WalletCards,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useExpenses, useTemplates } from '../hooks/useExpenses';
import { playSound } from '../lib/sounds';
import { useNotifications } from '../hooks/useNotification';
import { ReceiptUploader } from './ReceiptUploader';

interface ExpenseFormProps {
  onClose: () => void;
  editExpenseId?: string | null;
}

type PaymentMethod = 'cash' | 'card' | 'upi' | 'bank';
type TransactionType = 'expense' | 'income';

const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  icon: React.ReactNode;
}[] = [
  { id: 'cash', label: 'Cash', icon: <Banknote size={18} /> },
  { id: 'card', label: 'Card', icon: <CreditCard size={18} /> },
  { id: 'upi', label: 'UPI', icon: <Smartphone size={18} /> },
  { id: 'bank', label: 'Bank', icon: <Landmark size={18} /> },
];

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Food: <Utensils size={20} />,
  Transport: <Bus size={20} />,
  Shopping: <ShoppingBag size={20} />,
  Housing: <Home size={20} />,
  Entertainment: <Film size={20} />,
  Investment: <TrendingUp size={20} />,
  Health: <HeartPulse size={20} />,
  Education: <GraduationCap size={20} />,
  Other: <CircleDollarSign size={20} />,
  Work: <Briefcase size={20} />,
  Internship: <BookOpen size={20} />,
  Passive: <HandCoins size={20} />,
  Stock: <TrendingUp size={20} />,
  Properties: <Building2 size={20} />,
};

function normalizePaymentMethod(value: unknown): PaymentMethod {
  return PAYMENT_METHODS.some((method) => method.id === value)
    ? (value as PaymentMethod)
    : 'cash';
}

function normalizeTransactionType(value: unknown): TransactionType {
  return value === 'income' ? 'income' : 'expense';
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 768px)').matches);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const handleChange = () => setIsDesktop(media.matches);

    handleChange();
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isDesktop;
}

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onClose, editExpenseId }) => {
  const { categories: dbCategories, addExpense, updateExpense, expenses } = useExpenses();
  const { templates, addTemplate } = useTemplates();
  const { addToast } = useNotifications();
  const isDesktop = useIsDesktop();
  const [isTemplateSaving, setIsTemplateSaving] = useState(false);

  const [formData, setFormData] = useState({
    amount: '',
    categoryId: '',
    date: new Date().toISOString().split('T')[0],
    note: '',
    paymentMethod: 'cash' as PaymentMethod,
    type: 'expense' as TransactionType,
    receiptImage: '',
    mood: undefined as 'happy' | 'neutral' | 'regret' | 'excited' | 'stressed' | undefined,
    tags: '',
  });

  useEffect(() => {
    if (!editExpenseId) return;

    const expense = expenses.find((item) => item.id === editExpenseId);
    if (!expense) return;

    setFormData({
      amount: (expense.amount / 100).toString(),
      categoryId: expense.categoryId,
      date: new Date(expense.date).toISOString().split('T')[0],
      note: expense.note || '',
      paymentMethod: normalizePaymentMethod(expense.paymentMethod),
      type: normalizeTransactionType(expense.type),
      receiptImage: expense.receiptImage || '',
      mood: expense.mood,
      tags: expense.tags || '',
    });
  }, [editExpenseId, expenses]);

  const applyTemplate = (template: any) => {
    setFormData((current) => ({
      ...current,
      amount: template.amount ? (template.amount / 100).toString() : current.amount,
      categoryId: template.categoryId || current.categoryId,
      note: template.note || current.note,
      paymentMethod: normalizePaymentMethod(template.paymentMethod || current.paymentMethod),
    }));
    playSound('success');
    addToast('Template applied.', 'success');
  };

  const amountSizeClass =
    formData.amount.length > 10 ? 'text-4xl' : formData.amount.length > 7 ? 'text-5xl' : 'text-6xl sm:text-7xl';

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const amount = Number.parseFloat(formData.amount);
    if (!Number.isFinite(amount) || amount <= 0 || !formData.categoryId) {
      addToast('Add a valid amount and category.', 'error');
      return;
    }

    try {
      const data = {
        amount: Math.round(amount * 100),
        categoryId: formData.categoryId,
        date: new Date(formData.date),
        note: formData.note.trim(),
        paymentMethod: formData.paymentMethod,
        type: formData.type,
        isRecurring: false,
        receiptImage: formData.receiptImage,
        mood: formData.mood,
        tags: formData.tags.trim(),
      };

      if (editExpenseId) {
        await updateExpense(editExpenseId, data);
        addToast('Transaction updated.', 'success');
      } else {
        await addExpense(data);
        addToast('Transaction saved.', 'success');

        if (isTemplateSaving) {
          await addTemplate({
            name: formData.note.trim() || 'Saved transaction',
            amount: data.amount,
            categoryId: data.categoryId,
            note: data.note,
            paymentMethod: data.paymentMethod,
          });
        }
      }

      playSound('add');
      onClose();
    } catch {
      addToast('Failed to save transaction.', 'error');
    }
  };

  return (
    <motion.div
      className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 backdrop-blur-md md:items-stretch md:justify-end"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.aside
        initial={isDesktop ? { x: '100%' } : { y: '100%' }}
        animate={{ x: 0, y: 0 }}
        exit={isDesktop ? { x: '100%' } : { y: '100%' }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[28px] border border-[var(--border-subtle)] bg-[var(--surface-elevated)] shadow-2xl md:h-full md:max-h-none md:max-w-[520px] md:rounded-none md:border-y-0 md:border-r-0"
      >
        <div className="flex items-start justify-between border-b border-[var(--border-subtle)] px-6 py-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[var(--text-muted)]">
              {editExpenseId ? 'Edit transaction' : 'New transaction'}
            </p>
            <h2 className="mt-1.5 text-xl font-semibold tracking-tight">
              {editExpenseId ? 'Update details' : 'Record money movement'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--text-primary)]"
            aria-label="Close transaction form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-6 py-6">
            <div className="rounded-full bg-[var(--surface-soft)] p-1">
              <div className="grid grid-cols-2 gap-1">
                {(['expense', 'income'] as TransactionType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setFormData((current) => ({ ...current, type }))}
                    className={`rounded-full px-4 py-3 text-sm font-semibold transition-colors ${
                      formData.type === type
                        ? 'bg-[var(--surface-elevated)] text-[var(--text-primary)] shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {type === 'expense' ? 'Expense' : 'Income'}
                  </button>
                ))}
              </div>
            </div>

            <section className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Amount
              </label>
              <div className="flex items-baseline gap-3 border-b border-[var(--border-color)] pb-4">
                <span className="text-3xl font-semibold text-[var(--text-secondary)]">₹</span>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  inputMode="decimal"
                  className={`metric-number min-w-0 flex-1 bg-transparent font-semibold tracking-tight text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] ${amountSizeClass}`}
                  placeholder="0.00"
                  value={formData.amount}
                  onChange={(event) => setFormData((current) => ({ ...current, amount: event.target.value }))}
                />
              </div>
            </section>

            {!editExpenseId && templates.length > 0 ? (
              <section className="space-y-3">
                <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Templates
                </label>
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {templates.slice(0, 4).map((template) => (
                    <button
                      key={template.id}
                      type="button"
                      onClick={() => applyTemplate(template)}
                      className="shrink-0 rounded-full border border-[var(--border-color)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                    >
                      {template.name}
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            <section className="space-y-3">
              <label className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Category
              </label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {dbCategories.map((category) => {
                  const isSelected = formData.categoryId === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setFormData((current) => ({ ...current, categoryId: category.id }))}
                      className={`flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-sm font-semibold transition-colors ${
                        isSelected
                          ? 'border-[var(--brand)] bg-[var(--brand-muted)] text-[var(--brand)]'
                          : 'border-[var(--border-color)] bg-[var(--surface-soft)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {CATEGORY_ICONS[category.name] || <WalletCards size={20} />}
                      <span>{category.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Date
                </span>
                <input
                  type="date"
                  required
                  className="input-field w-full rounded-2xl px-4 py-3 text-sm font-medium focus:focus-ring"
                  value={formData.date}
                  onChange={(event) => setFormData((current) => ({ ...current, date: event.target.value }))}
                />
              </label>

              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  Payment
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {PAYMENT_METHODS.map((method) => {
                    const isSelected = formData.paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setFormData((current) => ({ ...current, paymentMethod: method.id }))}
                        className={`flex h-[46px] items-center justify-center rounded-2xl border transition-colors ${
                          isSelected
                            ? 'border-[var(--brand)] bg-[var(--brand-muted)] text-[var(--brand)]'
                            : 'border-[var(--border-color)] bg-[var(--surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                        title={method.label}
                      >
                        {method.icon}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <label className="space-y-2 block">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Notes
              </span>
              <textarea
                className="input-field h-28 w-full resize-none rounded-2xl px-4 py-3 text-sm focus:focus-ring"
                placeholder="What was this for?"
                value={formData.note}
                onChange={(event) => setFormData((current) => ({ ...current, note: event.target.value }))}
              />
            </label>

            <label className="space-y-2 block">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                Tags
              </span>
              <div className="relative">
                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
                <input
                  type="text"
                  className="input-field w-full rounded-2xl py-3 pl-11 pr-4 text-sm focus:focus-ring"
                  placeholder="trip, dinner, work"
                  value={formData.tags}
                  onChange={(event) => setFormData((current) => ({ ...current, tags: event.target.value }))}
                />
              </div>
            </label>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-[var(--brand-muted)] p-2 text-[var(--brand)]">
                  <ReceiptText size={18} />
                </div>
                <div>
                  <p className="text-sm font-semibold">Receipt</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {formData.receiptImage ? 'Image attached' : 'Attach an optional image'}
                  </p>
                </div>
              </div>
              <ReceiptUploader
                onUpload={(image) => setFormData((current) => ({ ...current, receiptImage: image }))}
                currentImage={formData.receiptImage}
              />
            </div>

            {!editExpenseId ? (
              <label className="flex items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--surface-soft)] p-4">
                <span>
                  <span className="block text-sm font-semibold">Save as template</span>
                  <span className="block text-xs text-[var(--text-secondary)]">Reuse this transaction later.</span>
                </span>
                <input
                  type="checkbox"
                  className="h-5 w-5 accent-[var(--brand)]"
                  checked={isTemplateSaving}
                  onChange={(event) => setIsTemplateSaving(event.target.checked)}
                />
              </label>
            ) : null}
          </div>

          <div className="border-t border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-5">
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--brand)] to-[#8b7aff] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[var(--brand-glow)] transition-all duration-200 hover:shadow-xl active:scale-[0.98]"
            >
              {editExpenseId ? 'Save changes' : 'Save transaction'} <Check size={18} />
            </button>
          </div>
        </form>
      </motion.aside>
    </motion.div>
  );
};
