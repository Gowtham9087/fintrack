import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { BudgetState, Budget } from "../../types";
import { budgetApi } from "../../api";
import { getCurrentMonth } from "../../utils/helpers";

const initialState: BudgetState = {
  items: [],
  loading: false,
  error: null,
  currentMonth: getCurrentMonth(),
};

export const fetchBudgets = createAsyncThunk(
  "budgets/fetchAll",
  async (_, { rejectWithValue }) => {
    try {
      const res = await budgetApi.getAll();
      return res.data;
    } catch {
      return rejectWithValue("Failed to fetch budgets");
    }
  }
);

export const addBudget = createAsyncThunk(
  "budgets/add",
  async (payload: Omit<Budget, "id">, { rejectWithValue }) => {
    try {
      const res = await budgetApi.create(payload);
      return res.data;
    } catch {
      return rejectWithValue("Failed to add budget");
    }
  }
);

const budgetSlice = createSlice({
  name: "budgets",
  initialState,
  reducers: {
    setCurrentMonth(state, action: PayloadAction<string>) {
      state.currentMonth = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBudgets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchBudgets.fulfilled, (state, action: PayloadAction<Budget[]>) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchBudgets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(addBudget.fulfilled, (state, action: PayloadAction<Budget>) => {
        state.items.push(action.payload);
      });
  },
});

export const { setCurrentMonth } = budgetSlice.actions;
export default budgetSlice.reducer;