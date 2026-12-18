import { useEffect, useRef } from "react";
import { FiList } from "react-icons/fi";

const imageUrlIsValid = (value) => {
  if (!value.trim()) return true;
  if (value.startsWith("data:image/")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

export default function DishForm({
  editingId,
  form,
  copy,
  inputClass,
  focusRing,
  updateField,
  handleImageUpload,
  submitDish,
  setFormOpen,
  setForm,
  error,
}) {
  const dialogRef = useRef(null);
  const firstFieldRef = useRef(null);

  useEffect(() => {
    firstFieldRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setFormOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const controls = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [setFormOpen]);

  const errors = {
    nameAr: form.nameAr.trim() ? "" : copy.nameRequired,
    nameEn: form.nameEn.trim() ? "" : copy.nameRequired,
    price:
      form.price !== "" && Number(form.price) > 0
        ? ""
        : copy.pricePositive,
    category: form.category ? "" : copy.categoryRequired,
    imageUrl: imageUrlIsValid(form.imageUrl) ? "" : copy.imageUrlInvalid,
  };
  const isValid =
    Object.values(errors).every((message) => !message);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={editingId ? copy.editDish : copy.addDish}
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#041817]/75 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={submitDish}
        noValidate
        className="my-6 w-full max-w-2xl rounded-3xl border border-[#E8D8C3] bg-[#FFF8EE] p-6 shadow-[0_20px_50px_rgba(7,59,58,0.25)] dark:border-[#123B38] dark:bg-[#072A28] sm:p-8"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FF8A65] text-xl text-[#073B3A]">
            <FiList aria-hidden="true" />
          </span>
          <h2 className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {editingId ? copy.editDish : copy.addDish}
          </h2>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.dishNameAr}
            <input
              ref={firstFieldRef}
              name="nameAr"
              value={form.nameAr}
              onChange={updateField}
              aria-invalid={Boolean(errors.nameAr)}
              aria-describedby={errors.nameAr ? "dish-name-ar-error" : undefined}
              className={inputClass}
              dir="rtl"
            />
            {errors.nameAr && (
              <span id="dish-name-ar-error" className="mt-1 block text-xs font-bold text-red-700 dark:text-red-300">
                {errors.nameAr}
              </span>
            )}
          </label>
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.dishNameEn}
            <input
              name="nameEn"
              value={form.nameEn}
              onChange={updateField}
              aria-invalid={Boolean(errors.nameEn)}
              aria-describedby={errors.nameEn ? "dish-name-en-error" : undefined}
              className={inputClass}
              dir="ltr"
            />
            {errors.nameEn && (
              <span id="dish-name-en-error" className="mt-1 block text-xs font-bold text-red-700 dark:text-red-300">
                {errors.nameEn}
              </span>
            )}
          </label>
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.descriptionAr}
            <textarea
              name="descriptionAr"
              value={form.descriptionAr}
              onChange={updateField}
              rows="3"
              className={inputClass}
              dir="rtl"
            />
          </label>
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.descriptionEn}
            <textarea
              name="descriptionEn"
              value={form.descriptionEn}
              onChange={updateField}
              rows="3"
              className={inputClass}
              dir="ltr"
            />
          </label>
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.price}
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={updateField}
              aria-invalid={Boolean(errors.price)}
              aria-describedby={errors.price ? "dish-price-error" : undefined}
              className={inputClass}
            />
            {errors.price && (
              <span id="dish-price-error" className="mt-1 block text-xs font-bold text-red-700 dark:text-red-300">
                {errors.price}
              </span>
            )}
          </label>
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {copy.category}
            <select
              name="category"
              value={form.category}
              onChange={updateField}
              aria-invalid={Boolean(errors.category)}
              aria-describedby={errors.category ? "dish-category-error" : undefined}
              className={inputClass}
            >
              {Object.entries(copy.categories).map(([id, title]) => (
                <option key={id} value={id}>{title}</option>
              ))}
            </select>
            {errors.category && (
              <span id="dish-category-error" className="mt-1 block text-xs font-bold text-red-700 dark:text-red-300">
                {errors.category}
              </span>
            )}
          </label>
          <label className="text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:col-span-2">
            {copy.imageUrl}
            <input
              name="imageUrl"
              value={form.imageUrl}
              onChange={updateField}
              aria-invalid={Boolean(errors.imageUrl)}
              aria-describedby={errors.imageUrl ? "dish-image-error" : undefined}
              className={inputClass}
              placeholder="https://"
              dir="ltr"
            />
            {errors.imageUrl && (
              <span id="dish-image-error" className="mt-1 block text-xs font-bold text-red-700 dark:text-red-300">
                {errors.imageUrl}
              </span>
            )}
          </label>
          <div className="rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/60 p-4 dark:border-[#123B38] dark:bg-[#072A28]/60 sm:col-span-2 sm:p-5">
            <label className="block text-sm font-bold text-[#073B3A] dark:text-[#FFF4E6]">
              {copy.uploadImage}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className={`mt-2 block w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-[#FF8A65] file:px-4 file:py-2 file:text-sm file:font-bold file:text-[#073B3A] dark:border-[#123B38] dark:bg-[#041817] dark:file:bg-[#FF8A65] dark:file:text-[#041817] ${focusRing}`}
              />
            </label>
            {form.imageUrl && (
              <div className="mt-4 flex items-end gap-4">
                <div>
                  <p className="mb-2 text-xs font-bold text-[#5C7A76] dark:text-[#B9D2CC]">
                    {copy.imagePreview}
                  </p>
                  <img
                    src={form.imageUrl}
                    alt={copy.imagePreview}
                    className="h-28 w-40 rounded-xl border border-[#E8D8C3] object-cover dark:border-[#123B38]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setForm((current) => ({ ...current, imageUrl: "" }))}
                  className={`rounded-full border border-[#E8D8C3] px-4 py-2 text-sm font-bold text-red-700 dark:border-[#123B38] dark:text-red-300 ${focusRing}`}
                >
                  {copy.removeImage}
                </button>
              </div>
            )}
          </div>
          <label className="flex items-center gap-3 rounded-2xl border border-[#E8D8C3] bg-[#FFF1E0]/60 px-4 py-3 text-sm font-bold text-[#073B3A] dark:border-[#123B38] dark:bg-[#072A28]/60 dark:text-[#FFF4E6] sm:col-span-2">
            <input
              name="available"
              type="checkbox"
              checked={form.available}
              onChange={updateField}
              className={`h-5 w-5 rounded border-[#E8D8C3] accent-[#0F766E] dark:accent-[#2DD4BF] ${focusRing}`}
            />
            {copy.available}
          </label>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm font-bold text-red-700 dark:text-red-300">
            {error}
          </p>
        )}
        <div className="mt-8 flex flex-col-reverse gap-3 border-t border-[#E8D8C3] pt-6 dark:border-[#123B38] sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setFormOpen(false)}
            className={`rounded-full border border-[#E8D8C3] px-6 py-3 text-sm font-bold text-[#0F766E] dark:border-[#123B38] dark:text-[#2DD4BF] ${focusRing}`}
          >
            {copy.cancel}
          </button>
          <button
            type="submit"
            disabled={!isValid}
            className={`rounded-full bg-[#FF8A65] px-6 py-3 text-sm font-bold text-[#073B3A] disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`}
          >
            {copy.save}
          </button>
        </div>
      </form>
    </div>
  );
}
