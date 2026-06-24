import { useSyncExternalStore } from 'react';
import { getDrizzleDb, saveDb } from '../db/client';
import * as schema from '../db/schema';
import { desc, eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';

export interface ExpenseRecord {
  id: string;
  amount: number;
  type: 'expense' | 'income';
  categoryId: string;
  date: Date;
  note: string | null;
  paymentMethod: string;
  receiptImage: string | null;
  isRecurring: boolean;
  recurringInterval: string | null;
  mood: string | null;
  currency: string | null;
  originalAmount: number | null;
  tags: string | null;
  createdAt: Date;
}

export interface CategoryRecord {
  id: string;
  name: string;
  icon: string;
  color: string;
  budgetAmount: number;
  type: 'expense' | 'income';
  createdAt: Date;
}

export interface TemplateRecord {
  id: string;
  name: string;
  amount: number | null;
  categoryId: string | null;
  note: string | null;
  paymentMethod: string | null;
  createdAt: Date;
}

interface Store {
  expenses: ExpenseRecord[];
  categories: CategoryRecord[];
  templates: TemplateRecord[];
  loading: boolean;
}

let store: Store = { expenses: [], categories: [], templates: [], loading: true };
const listeners: Set<() => void> = new Set();

function emit() {
  listeners.forEach((l) => l());
}

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getSnapshot(): Store {
  return store;
}

async function fetchAll() {
  try {
    const db = getDrizzleDb();
    const expenses = db.select().from(schema.expenses).orderBy(desc(schema.expenses.date)).all() as ExpenseRecord[];
    const categories = db.select().from(schema.categories).all() as CategoryRecord[];
    const templates = db.select().from(schema.templates).all() as TemplateRecord[];
    store = { expenses, categories, templates, loading: false };
  } catch (e) {
    console.error('Failed to fetch data:', e);
    store = { ...store, loading: false };
  }
  emit();
}

let initialized = false;

export async function initStore() {
  if (initialized) return;
  initialized = true;
  await fetchAll();
}

export async function addExpense(values: Record<string, unknown>) {
  const db = getDrizzleDb();
  const id = uuidv4();
  db.insert(schema.expenses).values({ ...values as any, id, createdAt: new Date() }).run();
  await saveDb();
  await fetchAll();
  return id;
}

export async function updateExpense(id: string, values: Record<string, unknown>) {
  const db = getDrizzleDb();
  db.update(schema.expenses).set(values as any).where(eq(schema.expenses.id, id)).run();
  await saveDb();
  await fetchAll();
}

export async function deleteExpense(id: string) {
  const db = getDrizzleDb();
  db.delete(schema.expenses).where(eq(schema.expenses.id, id)).run();
  await saveDb();
  await fetchAll();
}

export async function duplicateExpense(id: string) {
  const source = store.expenses.find((e) => e.id === id);
  if (!source) return;
  const { id: _, createdAt: __, date: ___, ...rest } = source;
  await addExpense({ ...rest, date: new Date() });
}

export async function addTemplate(values: Record<string, unknown>) {
  const db = getDrizzleDb();
  db.insert(schema.templates).values({ ...values as any, id: uuidv4(), createdAt: new Date() }).run();
  await saveDb();
  await fetchAll();
}

export async function deleteTemplate(id: string) {
  const db = getDrizzleDb();
  db.delete(schema.templates).where(eq(schema.templates.id, id)).run();
  await saveDb();
  await fetchAll();
}

export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
