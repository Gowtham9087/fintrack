# 💰 FinTrack — Personal Finance Tracker

A full-featured React + TypeScript + Redux Toolkit application built to cover **every topic in Week 8**.

---

## 🚀 Getting Started

```bash
cd finance-tracker
npm install
npm run dev
```

Open http://localhost:5173

---

## 📁 Project Structure

```
src/
├── types/
│   └── index.ts          ← All TypeScript interfaces, types, generics
├── api/
│   └── index.ts          ← Mock API with ApiResponse<T> generics
├── store/
│   ├── index.ts          ← Redux store + custom middleware + DevTools
│   └── slices/
│       ├── transactionsSlice.ts  ← Async thunks, reducers, actions
│       ├── budgetSlice.ts        ← Budget slice
│       └── uiSlice.ts            ← UI + User slices
├── hooks/
│   └── index.ts          ← Typed custom hooks (useTransactions, useBudgets...)
├── utils/
│   └── helpers.ts        ← Utility functions
├── App.tsx               ← Full UI with typed event handlers
└── main.tsx              ← Entry point
```

---

## ✅ Week 8 Topic Coverage

### TypeScript Fundamentals

| Topic | File | Example |
|---|---|---|
| **Type annotations** | `types/index.ts` | `amount: number`, `date: string` |
| **Type inference** | `utils/helpers.ts` | Return types inferred from functions |
| **Interfaces** | `types/index.ts` | `Transaction`, `Budget`, `User`, `FormField<T>` |
| **Type aliases** | `types/index.ts` | `TransactionId`, `CurrencyCode`, `SortField` |
| **Generics** | `types/index.ts`, `api/index.ts` | `ApiResponse<T>`, `PaginatedResponse<T>`, `FormField<T>` |
| **Advanced types** | `types/index.ts` | Union types, intersection types |
| **Utility types** | `types/index.ts` | `Omit<>`, `Partial<>`, `Pick<>`, `Readonly<>`, `Record<>` |
| **Mapped types** | `types/index.ts` | `BudgetMap = Record<TransactionCategory, Budget>` |

### TypeScript with React

| Topic | File | Example |
|---|---|---|
| **Typed props** | `App.tsx` | `{ onClose: () => void }` |
| **Typed state** | `App.tsx` | `useState<TransactionFormState>(defaultForm)` |
| **Typed hooks** | `hooks/index.ts` | `TypedUseSelectorHook<RootState>` |
| **Custom hooks** | `hooks/index.ts` | `useTransactions()`, `useBudgets()`, `useUI()` |
| **Typed event handlers** | `App.tsx` | `ChangeEvent<HTMLInputElement>`, `FormEvent<HTMLFormElement>` |

### Redux Toolkit

| Topic | File | Example |
|---|---|---|
| **Store configuration** | `store/index.ts` | `configureStore()` with typed reducers |
| **Slices** | `store/slices/*.ts` | `transactionsSlice`, `budgetSlice`, `uiSlice` |
| **Reducers** | All slices | `setFilters`, `clearFilters`, `toggleTheme` |
| **Actions** | All slices | `PayloadAction<Transaction>` |
| **Async thunks** | `transactionsSlice.ts` | `fetchTransactions`, `addTransaction`, `deleteTransaction` |
| **Redux middleware** | `store/index.ts` | Custom `loggerMiddleware` |
| **Redux DevTools** | `store/index.ts` | `devTools: process.env.NODE_ENV !== 'production'` |

---

## 🔑 Key Patterns

### Generic API Response
```ts
interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
  timestamp: string;
}
```

### Utility Types in Action
```ts
type NewTransaction    = Omit<Transaction, "id">;        // Create
type UpdateTransaction = Partial<Omit<Transaction, "id">>; // Edit
type TransactionSummary = Pick<Transaction, "id" | "title" | "amount">; // List
type ReadonlyTransaction = Readonly<Transaction>;         // Safe read
type BudgetMap = Record<TransactionCategory, Budget>;    // Map
```

### Typed Custom Hook
```ts
export const useTransactions = () => {
  const dispatch = useAppDispatch();  // typed dispatch
  const { items } = useAppSelector((state: RootState) => state.transactions);
  // ...returns typed add/update/remove/filter functions
};
```

### Typed Event Handlers
```ts
const handleChange = (e: ChangeEvent<HTMLInputElement>) => { ... }
const handleSubmit = (e: FormEvent<HTMLFormElement>) => { ... }
const handleSelect = (e: ChangeEvent<HTMLSelectElement>) => { ... }
```

---

## 🧩 Features

- ✅ Dashboard with income/expense/savings summary
- ✅ Add, view, delete transactions
- ✅ Filter transactions by type & search
- ✅ Budget tracker with progress bars
- ✅ Custom Redux logger middleware (check browser console)
- ✅ Redux DevTools support (install browser extension)
- ✅ Fully typed throughout — zero `any`

---

## 🛠 Tech Stack

- **React 18** + **TypeScript 5**
- **Redux Toolkit 2** + **React Redux 9**
- **Vite 5** (fast dev server)
- **DM Sans** (Google Fonts)
