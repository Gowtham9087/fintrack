// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// STATE MANAGEMENT PATTERNS & BEST PRACTICES
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// This file documents every pattern used in FinTrack.
// Each pattern has: What it is → Why we use it → Where it's used
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

// ─── PATTERN 1: Single Source of Truth ───────────────────────────────────────
//
// WHAT: All app state lives in ONE Redux store. No duplicate state across
//       components or local useState for shared data.
//
// WHY:  If transactions exist in two places they can go out of sync.
//       One store = one version of the truth.
//
// WHERE: store/index.ts — configureStore with all 4 slices combined.
//
// ✅ DO:   Read from Redux, mutate via dispatch
// ❌ DON'T: Copy Redux data into local useState and mutate locally

// ─── PATTERN 2: Selectors via Custom Hooks ────────────────────────────────────
//
// WHAT: Components never call useSelector directly. All Redux access goes
//       through custom hooks (useTransactions, useBudgets, useUI, useUser).
//
// WHY:  If you call useSelector in 10 components and the state shape changes,
//       you update 10 files. With hooks, you update 1.
//
// WHERE: hooks/index.ts
//
// ✅ DO:   const { transactions, add } = useTransactions();
// ❌ DON'T: const items = useSelector((state) => state.transactions.items);

// ─── PATTERN 3: Derived State with useMemo ────────────────────────────────────
//
// WHAT: Never store computed values in Redux. Compute them from raw state
//       using useMemo — it only recalculates when dependencies change.
//
// WHY:  If you store filteredTransactions in Redux, you have to keep it in sync
//       with both the items AND the filters. useMemo does this automatically.
//
// WHERE: hooks/index.ts → filteredAndSorted inside useTransactions()
//
// ✅ DO:   const filtered = useMemo(() => items.filter(...), [items, filters])
// ❌ DON'T: Store filteredItems in Redux state

// ─── PATTERN 4: Stable Dispatch Functions with useCallback ────────────────────
//
// WHAT: Wrap dispatch calls in useCallback so the function reference
//       doesn't change on every render.
//
// WHY:  Without useCallback, every render creates a new function reference.
//       Child components receiving it as a prop re-render unnecessarily.
//
// WHERE: hooks/index.ts → add, update, remove, applyFilters
//
// ✅ DO:   const add = useCallback((t) => dispatch(addTransaction(t)), [dispatch])
// ❌ DON'T: Return `(t) => dispatch(addTransaction(t))` directly

// ─── PATTERN 5: Optimistic Loading States ────────────────────────────────────
//
// WHAT: Every async operation tracks loading + error in Redux state.
//       UI shows loading spinner while waiting, error message on failure.
//
// WHY:  Users need feedback. A button that does nothing looks broken.
//
// WHERE: All slices have `loading: boolean` and `error: string | null`
//        extraReducers handle .pending / .fulfilled / .rejected
//
// ✅ DO:   if (loading) return <Spinner />; if (error) return <Error msg={error} />
// ❌ DON'T: Fire and forget — no loading/error states

// ─── PATTERN 6: Slice Ownership ──────────────────────────────────────────────
//
// WHAT: Each slice owns its own piece of state and its own actions.
//       No slice reaches into another slice's state.
//
// WHY:  Keeps code modular. transactionsSlice doesn't know budgetSlice exists.
//       You can add/remove slices without breaking others.
//
// WHERE: store/slices/ — 4 independent slices:
//        transactions → items, filters, sort
//        budgets      → items, currentMonth
//        user         → profile
//        ui           → modal, sidebar, theme
//
// ✅ DO:   Each slice manages its own domain
// ❌ DON'T: One mega-slice with all state combined

// ─── PATTERN 7: Action Naming Convention ─────────────────────────────────────
//
// WHAT: Every action follows "sliceName/actionName" pattern.
//       Async thunks use "sliceName/verbNoun" e.g. "transactions/fetchAll"
//
// WHY:  Redux DevTools shows action names. Good names = easy debugging.
//       You can tell what happened just by reading the action log.
//
// WHERE: createAsyncThunk("transactions/fetchAll", ...)
//        createAsyncThunk("transactions/add", ...)
//        createAsyncThunk("budgets/fetchAll", ...)

// ─── PATTERN 8: Type-First Development ───────────────────────────────────────
//
// WHAT: Write types BEFORE writing implementation code.
//       The types/index.ts file was created before api/, store/, or components/.
//
// WHY:  Types act as a design document. If Transaction needs `category`,
//       TypeScript will tell you everywhere you forgot to handle it.
//
// WHERE: src/types/index.ts is the foundation — everything imports from it.
//
// ✅ DO:   Define interface → implement → TypeScript catches mismatches
// ❌ DON'T: Write code first, add types later as an afterthought

// ─── PATTERN 9: Middleware for Cross-Cutting Concerns ────────────────────────
//
// WHAT: Use middleware for logic that applies to ALL actions — like logging,
//       analytics, or error reporting. Not in components, not in slices.
//
// WHY:  If you log in every component, you have 20 logging statements.
//       Middleware runs once for every single action automatically.
//
// WHERE: store/index.ts → loggerMiddleware
//
// ✅ DO:   Cross-cutting logic (logging, auth, analytics) → middleware
// ❌ DON'T: console.log in every component or every reducer

// ─── PATTERN 10: Strict TypeScript Configuration ──────────────────────────────
//
// WHAT: tsconfig.json has strict: true which enables:
//       - strictNullChecks: can't use a value that might be null/undefined
//       - noImplicitAny: every variable must have a known type
//       - strictFunctionTypes: function param types must match exactly
//       - noUnusedLocals / noUnusedParameters: dead code is an error
//
// WHY:  Strict mode catches entire categories of bugs at compile time
//       instead of at runtime. Your users never see those bugs.
//
// WHERE: tsconfig.json
//
// ✅ DO:   "strict": true in tsconfig
// ❌ DON'T: Turn off strict to "fix" TypeScript errors — fix the types instead

export {};
// ↑ Makes this a module so TypeScript doesn't complain about no exports