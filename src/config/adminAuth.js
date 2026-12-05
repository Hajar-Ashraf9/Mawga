export const TEMP_ADMIN_PASSWORD = import.meta.env.VITE_TEMP_ADMIN_PASSWORD;

const ADMIN_STORAGE_KEY = "mawga_is_admin";

export const isAdminPasswordConfigured = () => Boolean(TEMP_ADMIN_PASSWORD);

export const verifyAdminPassword = (password) =>
  isAdminPasswordConfigured() && password === TEMP_ADMIN_PASSWORD;

export const clearStoredAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  } catch {
    // The marker is never trusted for authorization.
  }
};
