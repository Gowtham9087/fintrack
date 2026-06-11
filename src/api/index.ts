import {
  Transaction, Budget, User, ApiResponse, PaginatedResponse,
  NewTransaction, UpdateTransaction, TransactionCategory, TransactionType, CurrencyCode,
} from "../types";
import { generateId, getCurrentMonth } from "../utils/helpers";

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function createResponse<T>(data: T, message = "Success"): ApiResponse<T> {
  return { data, message, success: true, timestamp: new Date().toISOString() };
}

// ─── Seed Data ───────────────────────────────────────────────────────────────
const seedTransactions: Transaction[] = [
  { id: "t1", title: "Monthly Salary", amount: 85000, type: TransactionType.INCOME, category: TransactionCategory.SALARY, date: "2026-06-01", note: "June salary" },
  { id: "t2", title: "Grocery Shopping", amount: 3200, type: TransactionType.EXPENSE, category: TransactionCategory.FOOD, date: "2026-06-02" },
  { id: "t3", title: "Freelance Project", amount: 25000, type: TransactionType.INCOME, category: TransactionCategory.FREELANCE, date: "2026-06-03", note: "Website redesign" },
  { id: "t4", title: "Electricity Bill", amount: 1800, type: TransactionType.EXPENSE, category: TransactionCategory.UTILITIES, date: "2026-06-04" },
  { id: "t5", title: "Netflix Subscription", amount: 649, type: TransactionType.EXPENSE, category: TransactionCategory.ENTERTAINMENT, date: "2026-06-05" },
  { id: "t6", title: "Uber Rides", amount: 1250, type: TransactionType.EXPENSE, category: TransactionCategory.TRANSPORT, date: "2026-06-06" },
  { id: "t7", title: "Medical Checkup", amount: 2000, type: TransactionType.EXPENSE, category: TransactionCategory.HEALTH, date: "2026-06-07" },
  { id: "t8", title: "Amazon Shopping", amount: 4500, type: TransactionType.EXPENSE, category: TransactionCategory.SHOPPING, date: "2026-06-08" },
];

const seedBudgets: Budget[] = [
  { id: "b1", category: TransactionCategory.FOOD, limit: 8000, spent: 3200, month: getCurrentMonth() },
  { id: "b2", category: TransactionCategory.ENTERTAINMENT, limit: 2000, spent: 649, month: getCurrentMonth() },
  { id: "b3", category: TransactionCategory.TRANSPORT, limit: 3000, spent: 1250, month: getCurrentMonth() },
  { id: "b4", category: TransactionCategory.SHOPPING, limit: 5000, spent: 4500, month: getCurrentMonth() },
];

const seedUser: User = {
  id: "u1", name: "Gowtham", email: "gowtham@gmail.com",
  currency: "INR" as CurrencyCode, monthlyIncomeGoal: 100000,
};

// ─── localStorage persistence ─────────────────────────────────────────────────
const STORAGE_KEY = "fintrack_transactions";

function loadTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Transaction[];
  } catch { /* ignore parse errors */ }
  // First time: save seed data and return it
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedTransactions));
  return [...seedTransactions];
}

function saveTransactions(txs: Transaction[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(txs));
}

// Initialise from localStorage — persists across refreshes
let transactions: Transaction[] = loadTransactions();
let budgets: Budget[] = [...seedBudgets];

// ─── Transaction API ──────────────────────────────────────────────────────────
export const transactionApi = {
  getAll: async (): Promise<PaginatedResponse<Transaction>> => {
    await delay(300);
    return {
      data: transactions, message: "Transactions fetched", success: true,
      timestamp: new Date().toISOString(), total: transactions.length, page: 1, limit: 1000,
    };
  },

  create: async (payload: NewTransaction): Promise<ApiResponse<Transaction>> => {
    await delay(300);
    const newTx: Transaction = { ...payload, id: generateId() };
    transactions = [newTx, ...transactions];
    saveTransactions(transactions);
    return createResponse(newTx, "Transaction added");
  },

  update: async (id: string, payload: UpdateTransaction): Promise<ApiResponse<Transaction>> => {
    await delay(300);
    transactions = transactions.map((t) => t.id === id ? { ...t, ...payload } : t);
    saveTransactions(transactions);
    const updated = transactions.find((t) => t.id === id)!;
    return createResponse(updated, "Transaction updated");
  },

  delete: async (id: string): Promise<ApiResponse<string>> => {
    await delay(200);
    transactions = transactions.filter((t) => t.id !== id);
    saveTransactions(transactions);
    return createResponse(id, "Transaction deleted");
  },
};

// ─── Budget API ───────────────────────────────────────────────────────────────
export const budgetApi = {
  getAll: async (): Promise<ApiResponse<Budget[]>> => {
    await delay(300);
    return createResponse(budgets, "Budgets fetched");
  },
  create: async (payload: Omit<Budget, "id">): Promise<ApiResponse<Budget>> => {
    await delay(300);
    const newBudget: Budget = { ...payload, id: generateId() };
    budgets = [...budgets, newBudget];
    return createResponse(newBudget, "Budget created");
  },
};

// ─── User API ─────────────────────────────────────────────────────────────────
export const userApi = {
  getProfile: async (): Promise<ApiResponse<User>> => {
    await delay(200);
    return createResponse(seedUser, "Profile fetched");
  },
};