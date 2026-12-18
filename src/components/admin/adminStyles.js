// Shared admin dashboard styling (plain hex palette, light + dark).
export const adminCard =
  "rounded-3xl border border-[#E8D8C3] bg-[#FFF8EE] shadow-[0_14px_34px_rgba(7,59,58,0.10)] transition-colors dark:border-[#123B38] dark:bg-[#072A28] dark:shadow-none";

export const adminIconChipPeach =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF8A65] text-xl text-[#073B3A]";

export const adminIconChipTeal =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0F766E] text-xl text-[#FFFFFF] dark:bg-[#2DD4BF] dark:text-[#041817]";

export const adminOrderNumberPill =
  "inline-flex w-fit rounded-full bg-[#073B3A] px-3 py-1 font-heading text-xs font-bold text-[#FFF4E6] dark:bg-[#123B38]";

export const adminTableHead =
  "bg-[#FFF1E0] text-xs font-bold text-[#5C7A76] dark:bg-[#041817] dark:text-[#B9D2CC]";

export const adminTableWrap =
  "overflow-hidden rounded-2xl border border-[#E8D8C3] dark:border-[#123B38]";

export function adminStatusPill(status) {
  const base = "rounded-full px-3 py-1 text-xs font-bold";
  if (status === "delivered") {
    return `${base} bg-[#FF8A65] text-[#073B3A]`;
  }
  if (status === "preparing" || status === "on_the_way") {
    return `${base} bg-[#0F766E] text-[#FFFFFF] dark:bg-[#2DD4BF] dark:text-[#041817]`;
  }
  if (status === "cancelled") {
    return `${base} bg-[#E8D8C3] text-[#5C7A76] dark:bg-[#123B38] dark:text-[#B9D2CC]`;
  }
  return `${base} bg-[#FF8A65]/30 text-[#073B3A] dark:bg-[#FF8A65]/25 dark:text-[#FFF4E6]`;
}
