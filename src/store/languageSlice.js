import { createSlice } from "@reduxjs/toolkit";

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem("mawga_language");
    return saved === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
};

const languageSlice = createSlice({
  name: "language",
  initialState: {
    lang: getInitialLanguage(),
  },
  reducers: {
    toggleLanguage: (state) => {
      state.lang = state.lang === "ar" ? "en" : "ar";
    },
    setLanguage: (state, action) => {
      state.lang = action.payload === "en" ? "en" : "ar";
    },
  },
});

export const { toggleLanguage, setLanguage } = languageSlice.actions;
export default languageSlice.reducer;
