// ─── Type Aliases ───────────────────────────────────────────────────────────
export type TransactionId = string;
export type UserId = string;
export type CategoryName = string;
export type CurrencyCode = "INR" | "USD" | "EUR" | "GBP";

// ─── Enums ───────────────────────────────────────────────────────────────────
export enum TransactionType {
  INCOME = "income",
  EXPENSE = "expense",
}

export enum TransactionCategory {
  SALARY = "Salary",
  FREELANCE = "Freelance",
  INVESTMENT = "Investment",
  FOOD = "Food",
  TRANSPORT = "Transport",
  ENTERTAINMENT = "Entertainment",
  UTILITIES = "Utilities",
  HEALTH = "Health",
  SHOPPING = "Shopping",
  OTHER = "Other",
}

// ─── Core Interfaces ─────────────────────────────────────────────────────────
export interface Transaction {
  id: TransactionId;
  title: string;
  amount: number;
  type: TransactionType;
  category: TransactionCategory;
  date: string; // ISO string
  note?: string;
  tags?: string[];
}

export interface Budget {
  id: string;
  category: TransactionCategory;
  limit: number;
  spent: number;
  month: string; // "YYYY-MM"
}

export interface User {
  id: UserId;
  name: string;
  email: string;
  currency: CurrencyCode;
  monthlyIncomeGoal: number;
}

export interface MonthlySummary {
  month: string;
  totalIncome: number;
  totalExpense: number;
  savings: number;
  savingsRate: number;
}

// ─── Generic API Response ────────────────────────────────────────────────────
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  total: number;
  page: number;
  limit: number;
}

// ─── Generic Form Field ───────────────────────────────────────────────────────
export interface FormField<T> {
  value: T;
  error: string | null;
  touched: boolean;
}

// ─── Utility Types in action ─────────────────────────────────────────────────
export type NewTransaction = Omit<Transaction, "id">; // for creating
export type UpdateTransaction = Partial<Omit<Transaction, "id">>; // for editing
export type TransactionSummary = Pick<
  Transaction,
  "id" | "title" | "amount" | "type" | "date"
>;
export type ReadonlyTransaction = Readonly<Transaction>;
export type BudgetMap = Record<TransactionCategory, Budget>;

// ─── Filter & Sort Types ──────────────────────────────────────────────────────
export interface TransactionFilters {
  type?: TransactionType;
  category?: TransactionCategory;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export type SortField = "date" | "amount" | "title";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

// ─── Redux State Types ────────────────────────────────────────────────────────
export interface TransactionsState {
  items: Transaction[];
  loading: boolean;
  error: string | null;
  filters: TransactionFilters;
  sort: SortConfig;
}

export interface BudgetState {
  items: Budget[];
  loading: boolean;
  error: string | null;
  currentMonth: string;
}

export interface UserState {
  profile: User | null;
  loading: boolean;
  error: string | null;
}

export interface UIState {
  sidebarOpen: boolean;
  activeModal: "add-transaction" | "edit-transaction" | "add-budget" | null;
  selectedTransactionId: TransactionId | null;
  theme: "light" | "dark";
}