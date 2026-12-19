import { Link } from "react-router-dom";

// Short status message. Optional action = { to, label } adds a link.
export default function Toast({ toast, action }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 end-4 z-[80] flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-[#FF8A65] bg-[#073B3A] px-5 py-3 text-sm font-bold text-[#FFF4E6] shadow-[0_14px_34px_rgba(7,59,58,0.35)] dark:border-[#FF8A65] dark:bg-[#072A28]"
    >
      <span>{toast}</span>
      {action && (
        <Link
          to={action.to}
          className="rounded-md text-[#FF8A65] underline decoration-2 underline-offset-4 transition-colors hover:text-[#FFAB91] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF8A65] focus-visible:ring-offset-2 focus-visible:ring-offset-[#073B3A]"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}
