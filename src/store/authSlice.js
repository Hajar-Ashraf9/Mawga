import { createSlice } from "@reduxjs/toolkit";

const ADMIN_STORAGE_KEY = "mawga_is_admin";

const getInitialAuth = () => {
  try {
    return localStorage.getItem(ADMIN_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
};

const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAdmin: getInitialAuth(),
  },
  reducers: {
    loginAdmin: (state) => {
      state.isAdmin = true;
      try {
        localStorage.setItem(ADMIN_STORAGE_KEY, "true");
      } catch {
        // The Redux state still works for this session.
      }
    },
    logoutAdmin: (state) => {
      state.isAdmin = false;
      try {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
      } catch {
        // The Redux state still works for this session.
      }
    },
  },
});

export const { loginAdmin, logoutAdmin } = authSlice.actions;
export default authSlice.reducer;
