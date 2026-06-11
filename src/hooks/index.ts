import { useDispatch, useSelector, TypedUseSelectorHook } from "react-redux";
import { useMemo, useCallback } from "react";
import { RootState, AppDispatch } from "../store";
import {
  fetchTransactionsStart, // Updated to use the Saga trigger
  addTransaction,
  updateTransaction,
  deleteTransaction,
  setFilters,
  clearFilters,
  setSort,
} from "../store/slices/transactionsSlice";
import { fetchBudgets, addBudget } from "../store/slices/budgetSlice";
import {
  openModal,
  closeModal,
  setSelectedTransaction,
  toggleTheme,
  fetchUserProfile
} from "../store/slices/uiSlice";
import {
  Transaction,
  TransactionFilters,
  SortConfig,
  NewTransaction,
  UpdateTransaction,
  Budget,
} from "../types";
import { getMonthlySummary } from "../utils/helpers";

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export const useTransactions = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error, filters, sort } = useAppSelector((state) => state.transactions);

  const filteredAndSorted = useMemo(() => {
    let result = [...items];
    if (filters.type) result = result.filter((t) => t.type === filters.type);
    if (filters.category) result = result.filter((t) => t.category === filters.category);
    if (filters.search) result = result.filter((t) => t.title.toLowerCase().includes(filters.search!.toLowerCase()));
    if (filters.dateFrom) result = result.filter((t) => t.date >= filters.dateFrom!);
    if (filters.dateTo) result = result.filter((t) => t.date <= filters.dateTo!);

    result.sort((a, b) => {
      let comparison = 0;
      if (sort.field === "amount") comparison = a.amount - b.amount;
      else if (sort.field === "date") comparison = a.date.localeCompare(b.date);
      else comparison = a.title.localeCompare(b.title);
      return sort.direction === "asc" ? comparison : -comparison;
    });

    return result;
  }, [items, filters, sort]);

  // Dispatch the Saga action
  const fetch = useCallback(() => dispatch(fetchTransactionsStart()), [dispatch]);
  const add = useCallback((t: NewTransaction) => dispatch(addTransaction(t)), [dispatch]);
  const update = useCallback((id: string, payload: UpdateTransaction) => dispatch(updateTransaction({ id, payload })), [dispatch]);
  const remove = useCallback((id: string) => dispatch(deleteTransaction(id)), [dispatch]);
  const applyFilters = useCallback((f: TransactionFilters) => dispatch(setFilters(f)), [dispatch]);
  const resetFilters = useCallback(() => dispatch(clearFilters()), [dispatch]);
  const applySort = useCallback((s: SortConfig) => dispatch(setSort(s)), [dispatch]);

  return {
    transactions: filteredAndSorted,
    allTransactions: items,
    loading, error, filters, sort,
    fetch, add, update, remove, applyFilters, resetFilters, applySort,
  };
};

export const useSummary = () => {
  const items = useAppSelector((state) => state.transactions.items);
  return useMemo(() => getMonthlySummary(items), [items]);
};

export const useBudgets = () => {
  const dispatch = useAppDispatch();
  const { items, loading, error } = useAppSelector((state) => state.budgets);
  const fetch = useCallback(() => dispatch(fetchBudgets()), [dispatch]);
  const add = useCallback((b: Omit<Budget, "id">) => dispatch(addBudget(b)), [dispatch]);
  return { budgets: items, loading, error, fetch, add };
};

export const useUI = () => {
  const dispatch = useAppDispatch();
  const ui = useAppSelector((state) => state.ui);
  return {
    ...ui,
    openModal: (modal: Parameters<typeof openModal>[0]) => dispatch(openModal(modal)),
    closeModal: () => dispatch(closeModal()),
    selectTransaction: (id: string) => dispatch(setSelectedTransaction(id)),
    toggleTheme: () => dispatch(toggleTheme()),
  };
};

export const useUser = () => {
  const dispatch = useAppDispatch();
  const { profile, loading } = useAppSelector((state) => state.user);
  const fetch = useCallback(() => dispatch(fetchUserProfile()), [dispatch]);
  return { profile, loading, fetch };
};