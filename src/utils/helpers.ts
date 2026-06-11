import { Transaction, TransactionType, MonthlySummary } from "../types";

export const generateId = (): string =>
  `id_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const getCurrentMonth = (): string =>
  new Date().toISOString().slice(0, 7);

export const formatCurrency = (amount: number, currency = "INR"): string =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(
    amount
  );

export const formatDate = (dateStr: string): string =>
  new Date(dateStr).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const getMonthlySummary = (
  transactions: Transaction[]
): MonthlySummary => {
  const month = getCurrentMonth();
  const monthly = transactions.filter((t) => t.date.startsWith(month));
  const totalIncome = monthly
    .filter((t) => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = monthly
    .filter((t) => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);
  const savings = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;
  return { month, totalIncome, totalExpense, savings, savingsRate };
};

export const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    Salary: "#22c55e",
    Freelance: "#3b82f6",
    Investment: "#a855f7",
    Food: "#f97316",
    Transport: "#06b6d4",
    Entertainment: "#ec4899",
    Utilities: "#eab308",
    Health: "#ef4444",
    Shopping: "#8b5cf6",
    Other: "#6b7280",
  };
  return colors[category] ?? "#6b7280";
};