export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 end-4 z-[80] max-w-[calc(100%-2rem)] rounded-xl border border-[#C9DAEE] bg-[#0A1A6B] px-4 py-3 text-sm font-bold text-white shadow-xl dark:border-[#1C2B55]"
    >
      {toast}
    </div>
  );
}
