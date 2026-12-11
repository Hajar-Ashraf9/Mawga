const ADMIN_STORAGE_KEY = "mawga_is_admin";
const LOGIN_LOCK_KEY = "mawga_admin_login_lock";

export const MAX_LOGIN_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 5 * 60 * 1000;
export const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000;

export const getAdminPassword = () =>
  import.meta.env?.VITE_ADMIN_PASSWORD || "";

export const ADMIN_PASSWORD = getAdminPassword();

export const isAdminPasswordConfigured = () => Boolean(getAdminPassword());

export const verifyAdminPassword = (password) => {
  const expectedPassword = getAdminPassword();
  return expectedPassword.length > 0 && password === expectedPassword;
};

export const clearStoredAdminSession = () => {
  try {
    localStorage.removeItem(ADMIN_STORAGE_KEY);
  } catch {
    // The marker is never trusted for authorization.
  }
};

const readLoginLockState = () => {
  try {
    const raw = localStorage.getItem(LOGIN_LOCK_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    return {
      attempts: Number(parsed?.attempts) || 0,
      lockedUntil: Number(parsed?.lockedUntil) || 0,
    };
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
};

const writeLoginLockState = (lockState) => {
  try {
    localStorage.setItem(LOGIN_LOCK_KEY, JSON.stringify(lockState));
  } catch {
    // Ignore unavailable storage in restricted browser contexts.
  }
};

export const clearLoginAttempts = () => {
  try {
    localStorage.removeItem(LOGIN_LOCK_KEY);
  } catch {
    // Ignore unavailable storage in restricted browser contexts.
  }
};

export const getLoginLockState = (now = Date.now()) => {
  const lockState = readLoginLockState();

  if (lockState.lockedUntil && lockState.lockedUntil <= now) {
    clearLoginAttempts();
    return { attempts: 0, lockedUntil: 0, remainingMs: 0, isLocked: false };
  }

  return {
    ...lockState,
    remainingMs: Math.max(0, lockState.lockedUntil - now),
    isLocked: lockState.lockedUntil > now,
  };
};

export const recordFailedLoginAttempt = (now = Date.now()) => {
  const currentState = getLoginLockState(now);
  const attempts = currentState.attempts + 1;
  const lockedUntil =
    attempts >= MAX_LOGIN_ATTEMPTS ? now + LOCKOUT_DURATION_MS : 0;
  const nextState = { attempts, lockedUntil };
  writeLoginLockState(nextState);

  return {
    ...nextState,
    remainingMs: Math.max(0, lockedUntil - now),
    isLocked: lockedUntil > now,
  };
};
