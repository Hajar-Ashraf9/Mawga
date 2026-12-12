export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 end-4 z-[80] max-w-[calc(100%-2rem)] rounded-xl border border-[#E8D8C3] bg-[#0F766E] px-4 py-3 text-sm font-bold text-white shadow-xl dark:border-[#1C4F4B]"
    >
      {toast}
    </div>
  );
}
