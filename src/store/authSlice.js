import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  clearLoginAttempts,
  clearStoredAdminSession,
  getLoginLockState,
  isAdminPasswordConfigured,
  recordFailedLoginAttempt,
  verifyAdminPassword,
} from "../config/adminAuth";

export const restoreAdminSession = createAsyncThunk(
  "auth/restoreAdminSession",
  async () => {
    clearStoredAdminSession();
    return false;
  }
);

export const loginAdmin = createAsyncThunk(
  "auth/loginAdmin",
  async (password, { rejectWithValue }) => {
    if (!isAdminPasswordConfigured()) {
      return rejectWithValue("not-configured");
    }

    if (getLoginLockState().isLocked) {
      return rejectWithValue("locked");
    }

    if (!verifyAdminPassword(password)) {
      const nextState = recordFailedLoginAttempt();
      return rejectWithValue(nextState.isLocked ? "locked" : "invalid-password");
    }

    clearLoginAttempts();
    return true;
  }
);

export const logoutAdmin = createAsyncThunk("auth/logoutAdmin", async () => {
  clearStoredAdminSession();
  clearLoginAttempts();
});

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAdmin: false,
    status: "checking",
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(restoreAdminSession.fulfilled, (state, action) => {
        state.isAdmin = action.payload;
        state.status = action.payload ? "authenticated" : "unauthenticated";
      })
      .addCase(restoreAdminSession.rejected, (state) => {
        state.isAdmin = false;
        state.status = "unauthenticated";
      })
      .addCase(loginAdmin.pending, (state) => {
        state.status = "checking";
      })
      .addCase(loginAdmin.fulfilled, (state) => {
        state.isAdmin = true;
        state.status = "authenticated";
      })
      .addCase(loginAdmin.rejected, (state) => {
        state.isAdmin = false;
        state.status = "unauthenticated";
      })
      .addCase(logoutAdmin.pending, (state) => {
        state.isAdmin = false;
        state.status = "unauthenticated";
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.isAdmin = false;
        state.status = "unauthenticated";
      });
  },
});

export default authSlice.reducer;
