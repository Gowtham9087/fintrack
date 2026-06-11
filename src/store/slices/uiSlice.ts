import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { UserState, UIState, User, TransactionId } from "../../types";
import { userApi } from "../../api";

// ─── User Slice ───────────────────────────────────────────────────────────────
const userInitialState: UserState = {
  profile: null,
  loading: false,
  error: null,
};

export const fetchUserProfile = createAsyncThunk(
  "user/fetchProfile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await userApi.getProfile();
      return res.data;
    } catch {
      return rejectWithValue("Failed to fetch profile");
    }
  }
);

export const userSlice = createSlice({
  name: "user",
  initialState: userInitialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action: PayloadAction<User>) => {
        state.loading = false;
        state.profile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// ─── UI Slice ─────────────────────────────────────────────────────────────────
const uiInitialState: UIState = {
  sidebarOpen: false,
  activeModal: null,
  selectedTransactionId: null,
  theme: "dark",
};

export const uiSlice = createSlice({
  name: "ui",
  initialState: uiInitialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    openModal(state, action: PayloadAction<UIState["activeModal"]>) {
      state.activeModal = action.payload;
    },
    closeModal(state) {
      state.activeModal = null;
      state.selectedTransactionId = null;
    },
    setSelectedTransaction(state, action: PayloadAction<TransactionId>) {
      state.selectedTransactionId = action.payload;
      state.activeModal = "edit-transaction";
    },
    toggleTheme(state) {
      state.theme = state.theme === "dark" ? "light" : "dark";
    },
  },
});

export const {
  toggleSidebar,
  openModal,
  closeModal,
  setSelectedTransaction,
  toggleTheme,
} = uiSlice.actions;

export default uiSlice.reducer;