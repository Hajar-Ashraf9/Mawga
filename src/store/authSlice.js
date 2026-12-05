import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  clearStoredAdminSession,
  isAdminPasswordConfigured,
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

    if (!verifyAdminPassword(password)) {
      return rejectWithValue("invalid-password");
    }

    return true;
  }
);

export const logoutAdmin = createAsyncThunk("auth/logoutAdmin", async () => {
  clearStoredAdminSession();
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
