import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff, FiLock } from "react-icons/fi";
import { loginAdmin } from "../store/authSlice";
import { getLoginLockState } from "../config/adminAuth";
import { translations } from "../data/translations";

export default function AdminLogin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = useSelector((state) => state.language.lang);
  const isAdmin = useSelector((state) => state.auth.isAdmin);
  const copy = translations[lang].adminLogin;
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [lockedUntil, setLockedUntil] = useState(
    () => getLoginLockState().lockedUntil
  );
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!lockedUntil) return undefined;
    const intervalId = window.setInterval(() => {
      const currentTime = Date.now();
      setNow(currentTime);
      if (currentTime >= lockedUntil) {
        setLockedUntil(0);
      }
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [lockedUntil]);

  const remainingMs = Math.max(0, lockedUntil - now);
  const isLocked = remainingMs > 0;
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const remainingMinutes = Math.floor(remainingSeconds / 60);
  const remainingClock = `${String(remainingMinutes).padStart(2, "0")}:${String(
    remainingSeconds % 60
  ).padStart(2, "0")}`;
  const lockoutMessage =
    lang === "ar"
      ? `تم قفل تسجيل الدخول مؤقتًا بعد 5 محاولات خاطئة. حاول مرة أخرى بعد ${remainingMinutes} ${
          remainingMinutes === 1
            ? "دقيقة"
            : remainingMinutes === 2
              ? "دقيقتين"
              : "دقائق"
        } (${remainingClock}).`
      : `Too many incorrect password attempts. Login is locked. Try again in ${remainingMinutes} ${
          remainingMinutes === 1 ? "minute" : "minutes"
        } (${remainingClock}).`;

  if (isAdmin) return <Navigate to="/Admin" replace />;

  const submitLogin = async (event) => {
    event.preventDefault();

    if (isLocked) {
      setNow(Date.now());
      return;
    }

    setError("");

    try {
      await dispatch(loginAdmin(password)).unwrap();
      const destination = location.state?.from?.pathname || "/Admin";
      navigate(destination, { replace: true });
    } catch (reason) {
      if (reason === "locked") {
        setLockedUntil(getLoginLockState().lockedUntil);
        setNow(Date.now());
        setError("");
      } else {
        setError(
          reason === "not-configured"
            ? copy.passwordNotConfigured
            : copy.invalidPassword
        );
      }
    }
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7FAFF] px-4 py-12 transition-colors duration-300 dark:bg-[#050B24]">
      <section className="w-full max-w-md rounded-3xl border border-[#C9DAEE] bg-[#E3EEFA] p-6 shadow-sm dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#6BC7F8] text-xl text-[#000438]">
          <FiLock aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-heading text-3xl font-bold text-[#000438] dark:text-[#EAF2FF]">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
          {copy.subtitle}
        </p>

        <form onSubmit={submitLogin} className="mt-6">
          <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
            {copy.passwordLabel}
            <span className="relative mt-2 block">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder={copy.passwordPlaceholder}
                required
                disabled={isLocked}
                className={`w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 pe-12 text-base font-normal outline-none transition-colors focus:border-[#1F6FB5] focus:ring-2 focus:ring-[#1F6FB5]/20 disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#1C2B55] dark:bg-[#050B24] dark:placeholder:text-[#A5B5D6] ${focusRing}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? copy.hidePassword : copy.showPassword}
                className={`absolute inset-y-0 end-2 my-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1F6FB5] dark:text-[#6BC7F8] ${focusRing}`}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </span>
          </label>
          {error && (
            <p role="alert" className="mt-3 text-sm font-bold text-red-700 dark:text-red-300">
              {error}
            </p>
          )}
          {isLocked && (
            <p role="alert" className="mt-3 text-sm font-bold text-red-700 dark:text-red-300">
              {lockoutMessage}
            </p>
          )}
          <button
            type="submit"
            disabled={isLocked}
            className={`mt-5 w-full rounded-full bg-[#6BC7F8] px-8 py-3.5 text-base font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] hover:text-[#FFFFFF] disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-[#0A1A6B] dark:hover:text-[#FFFFFF] ${focusRing}`}
          >
            {copy.submit}
          </button>
        </form>

        <p className="mt-5 rounded-xl border border-[#C9DAEE] px-4 py-3 text-xs leading-relaxed text-[#4A5F85] dark:border-[#1C2B55] dark:text-[#A5B5D6]">
          {copy.securityNotice}
        </p>
      </section>
    </main>
  );
}
