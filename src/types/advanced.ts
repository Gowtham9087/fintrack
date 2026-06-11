import { Transaction, Budget, User, TransactionType } from "./index";

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 1. TYPE INFERENCE — TypeScript figures out the type automatically
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// TypeScript infers the return type as `number` — no annotation needed
export const calcTotal = (transactions: Transaction[]) =>
  transactions.reduce((sum, t) => sum + t.amount, 0);
//                     ^^^ inferred as number

// TypeScript infers this as `{ label: string; value: TransactionType }[]`
export const TRANSACTION_TYPE_OPTIONS = [
  { label: "Income", value: TransactionType.INCOME },
  { label: "Expense", value: TransactionType.EXPENSE },
];
// Hover over TRANSACTION_TYPE_OPTIONS in VS Code — you'll see TypeScript
// inferred the full type without you writing a single annotation

// `typeof` extracts the inferred type from a value
export type TransactionTypeOption = (typeof TRANSACTION_TYPE_OPTIONS)[number];
// Result: { label: string; value: TransactionType }

// ReturnType<> extracts the return type of any function
export type CalcTotalReturn = ReturnType<typeof calcTotal>;
// Result: number

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 2. CUSTOM MAPPED TYPES — transform every key of an existing type
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// Makes every field nullable — useful for form reset states
// [K in keyof T] iterates over every key of T
export type Nullable<T> = {
  [K in keyof T]: T[K] | null;
};

export type NullableTransaction = Nullable<Transaction>;
// Result: { id: string | null; title: string | null; amount: number | null; ... }

// Makes every field a string — useful for raw form input values
export type Stringified<T> = {
  [K in keyof T]: string;
};

export type TransactionFormRaw = Stringified<
  Pick<Transaction, "title" | "amount" | "date" | "note">
>;
// Result: { title: string; amount: string; date: string; note: string }
// ^^^ This is exactly why form state uses strings — inputs always return strings!

// Adds a `dirty` flag to every field — useful for form validation tracking
export type WithDirty<T> = {
  [K in keyof T]: { value: T[K]; dirty: boolean };
};

export type DirtyTransactionForm = WithDirty<
  Pick<Transaction, "title" | "amount">
>;
// Result: { title: { value: string; dirty: boolean }; amount: { value: number; dirty: boolean } }

// Makes every field readonly — prevents accidental mutation
export type DeepReadonly<T> = {
  readonly [K in keyof T]: T[K] extends object ? DeepReadonly<T[K]> : T[K];
};

export type ImmutableUser = DeepReadonly<User>;
// Result: every field is readonly, recursively

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 3. CONDITIONAL TYPES — type changes based on a condition (like a ternary)
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// If T is an array, return the item type. Otherwise return T itself.
export type UnwrapArray<T> = T extends (infer Item)[] ? Item : T;

export type SingleTransaction = UnwrapArray<Transaction[]>; // → Transaction
export type SingleBudget = UnwrapArray<Budget[]>;           // → Budget
export type JustAString = UnwrapArray<string>;              // → string (not array)

// If T has an `id` field, it's an existing record. Otherwise it's a new one.
export type IsExistingRecord<T> = T extends { id: string } ? true : false;

export type TransactionExists = IsExistingRecord<Transaction>; // → true
export type NewRecordCheck = IsExistingRecord<{ title: string }>; // → false

// Extract only the string keys from an object type
export type StringKeys<T> = {
  [K in keyof T]: T[K] extends string ? K : never;
}[keyof T];

export type TransactionStringFields = StringKeys<Transaction>;
// Result: "id" | "title" | "category" | "date" | "note"
// (excludes amount: number, type: enum, tags: string[])

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 4. TEMPLATE LITERAL TYPES — string types with patterns
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// Only valid month strings like "2026-01", "2026-12"
export type MonthString = `${number}-${number}`;

// Redux action type strings — enforces "sliceName/actionName" pattern
export type ReduxActionType =
  | `transactions/${string}`
  | `budgets/${string}`
  | `user/${string}`
  | `ui/${string}`;

// Typed sort keys — combines field + direction
type SortableField = "amount" | "date" | "title";
type Direction = "asc" | "desc";
export type SortKey = `${SortableField}_${Direction}`;
// Result: "amount_asc" | "amount_desc" | "date_asc" | "date_desc" | "title_asc" | "title_desc"

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 5. FUNCTION OVERLOADS — same function, different typed signatures
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// Overload signatures — define what inputs produce what outputs
export function formatAmount(amount: number): string;
export function formatAmount(amount: number, currency: "INR"): string;
export function formatAmount(amount: number, currency: "USD"): string;

// Implementation — handles all cases
export function formatAmount(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
  }).format(amount);
}

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// 6. DISCRIMINATED UNIONS — type narrowing with a shared tag field
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// Each variant has a unique `status` — TypeScript narrows the type in switch/if
export type AsyncState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

export type TransactionLoadState = AsyncState<Transaction[]>;

// Usage example — TypeScript knows exactly which fields exist in each branch
export function getStateMessage(state: TransactionLoadState): string {
  switch (state.status) {
    case "idle":    return "Not started";
    case "loading": return "Loading...";
    case "success": return `${state.data.length} transactions loaded`; // ← data only available here
    case "error":   return `Error: ${state.error}`;                    // ← error only available here
  }
}