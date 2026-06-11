import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import {
  TransactionsState,
  Transaction,
  NewTransaction,
  UpdateTransaction,
  TransactionFilters,
  SortConfig,
} from "../../types";
import { transactionApi } from "../../api";

const initialState: TransactionsState = {
  items: [],
  loading: false,
  error: null,
  filters: {},
  sort: { field: "date", direction: "desc" },
};

// Keep other thunks as they are
export const addTransaction = createAsyncThunk(
  "transactions/add",
  async (payload: NewTransaction, { rejectWithValue }) => {
    try {
      const res = await transactionApi.create(payload);
      return res.data;
    } catch (err) {
      return rejectWithValue("Failed to add transaction");
    }
  }
);

export const updateTransaction = createAsyncThunk(
  "transactions/update",
  async (
    { id, payload }: { id: string; payload: UpdateTransaction },
    { rejectWithValue }
  ) => {
    try {
      const res = await transactionApi.update(id, payload);
      return res.data;
    } catch (err) {
      return rejectWithValue("Failed to update transaction");
    }
  }
);

export const deleteTransaction = createAsyncThunk(
  "transactions/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await transactionApi.delete(id);
      return id;
    } catch (err) {
      return rejectWithValue("Failed to delete transaction");
    }
  }
);

const transactionsSlice = createSlice({
  name: "transactions",
  initialState,
  reducers: {
    // --- New Saga Triggers ---
    fetchTransactionsStart(state) {
      state.loading = true;
      state.error = null;
    },
    fetchTransactionsSuccess(state, action: PayloadAction<Transaction[]>) {
      state.loading = false;
      state.items = action.payload;
    },
    fetchTransactionsFailure(state, action: PayloadAction<string>) {
      state.loading = false;
      state.error = action.payload;
    },
    // --- Filters & Sort ---
    setFilters(state, action: PayloadAction<TransactionFilters>) {
      state.filters = action.payload;
    },
    clearFilters(state) {
      state.filters = {};
    },
    setSort(state, action: PayloadAction<SortConfig>) {
      state.sort = action.payload;
    },
  },
  extraReducers: (builder) => {
    // add
    builder
      .addCase(addTransaction.pending, (state) => {
        state.loading = true;
      })
      .addCase(addTransaction.fulfilled, (state, action: PayloadAction<Transaction>) => {
        state.loading = false;
        state.items.unshift(action.payload);
      })
      .addCase(addTransaction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // update
    builder.addCase(updateTransaction.fulfilled, (state, action: PayloadAction<Transaction>) => {
      const idx = state.items.findIndex((t) => t.id === action.payload.id);
      if (idx !== -1) state.items[idx] = action.payload;
    });

    // delete
    builder.addCase(deleteTransaction.fulfilled, (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
    });
  },
});

export const { 
  fetchTransactionsStart, fetchTransactionsSuccess, fetchTransactionsFailure,
  setFilters, clearFilters, setSort 
} = transactionsSlice.actions;

export default transactionsSlice.reducer;