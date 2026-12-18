export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 end-4 z-[80] max-w-[calc(100%-2rem)] rounded-2xl border border-[#FF8A65] bg-[#073B3A] px-5 py-3 text-sm font-bold text-[#FFF4E6] shadow-[0_14px_34px_rgba(7,59,58,0.35)] dark:border-[#FF8A65] dark:bg-[#072A28]"
    >
      {toast}
    </div>
  );
}
