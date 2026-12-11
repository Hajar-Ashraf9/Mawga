import { useEffect, useRef, useState } from "react";
import { FiImage, FiSave, FiTrash2 } from "react-icons/fi";
import defaultHeroImg from "../../assets/mawga-terrace.png";
import {
  compressImageFile,
  getHeroImage,
  readImageFileAsDataUrl,
  removeHeroImage,
  saveHeroImage,
} from "../../services/siteSettingsService";

export default function HeroImageSettings({ copy, focusRing = "" }) {
  const heroCopy = copy.heroImage;
  const [savedImage, setSavedImage] = useState(() => getHeroImage());
  const [pendingFile, setPendingFile] = useState(null);
  const [pendingPreview, setPendingPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef(null);
  const previewObjectUrlRef = useRef("");

  const revokePreviewObjectUrl = () => {
    const url = previewObjectUrlRef.current;
    if (url.startsWith("blob:")) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        // Ignore unavailable object URLs.
      }
    }
    previewObjectUrlRef.current = "";
  };

  useEffect(
    () => () => {
      const url = previewObjectUrlRef.current;
      if (url.startsWith("blob:")) {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // Ignore unavailable object URLs.
        }
      }
    },
    []
  );

  const clearPendingImage = () => {
    revokePreviewObjectUrl();
    setPendingFile(null);
    setPendingPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError(heroCopy.error);
      setSuccess("");
      event.target.value = "";
      return;
    }

    revokePreviewObjectUrl();
    setError("");
    setSuccess("");
    setPendingFile(file);

    let objectUrl = "";
    try {
      objectUrl = URL.createObjectURL(file);
    } catch {
      // Fall through to reading the file as a data URL for the preview.
    }

    if (objectUrl) {
      previewObjectUrlRef.current = objectUrl;
      setPendingPreview(objectUrl);
      return;
    }

    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setPendingPreview(dataUrl);
    } catch {
      setPendingFile(null);
      setError(heroCopy.error);
    }
  };

  const handleSaveHeroImage = async () => {
    if (!pendingFile || saving) return;

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      let dataUrl;
      try {
        dataUrl = await compressImageFile(pendingFile);
      } catch {
        dataUrl = await readImageFileAsDataUrl(pendingFile);
      }
      saveHeroImage(dataUrl);
      setSavedImage(dataUrl);
      clearPendingImage();
      setSuccess(heroCopy.saved);
    } catch {
      setError(heroCopy.error);
    } finally {
      setSaving(false);
    }
  };

  const handleUseDefault = () => {
    removeHeroImage();
    setSavedImage(null);
    clearPendingImage();
    setError("");
    setSuccess(heroCopy.removed);
  };

  const previewSrc = pendingPreview || savedImage || defaultHeroImg;
  const previewLabel = pendingPreview ? heroCopy.preview : heroCopy.currentImage;
  const canSave = Boolean(pendingFile) && !saving;
  const canUseDefault = Boolean(savedImage || pendingPreview);

  return (
    <section
      aria-labelledby="hero-image-settings-title"
      className="rounded-2xl border border-[#C9DAEE] bg-white p-6 shadow-sm transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6BC7F8] text-xl text-[#000438] shadow-sm">
          <FiImage aria-hidden="true" />
        </span>
        <h2
          id="hero-image-settings-title"
          className="font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-2xl"
        >
          {heroCopy.settingsTitle}
        </h2>
      </div>

      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4A5F85] dark:text-[#A5B5D6]">
        {heroCopy.description}
      </p>

      <div className="mt-6">
        <p className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
          {previewLabel}
        </p>
        <img
          src={previewSrc}
          alt={previewLabel}
          className="mt-3 h-64 w-full rounded-xl border border-[#C9DAEE] object-cover dark:border-[#1C2B55] sm:h-80"
        />
      </div>

      <label className="mt-6 block text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
        {heroCopy.uploadLabel}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className={`mt-2 block w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-[#6BC7F8] file:px-4 file:py-2 file:text-sm file:font-bold file:text-[#000438] outline-none focus:border-[#1F6FB5] focus:ring-2 focus:ring-[#1F6FB5]/20 dark:border-[#1C2B55] dark:bg-[#050B24] dark:file:bg-[#6BC7F8] dark:file:text-[#050B24] ${focusRing}`}
        />
      </label>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-800 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </p>
      )}
      {success && (
        <p
          role="status"
          className="mt-4 rounded-xl border border-[#C9DAEE] bg-[#E3EEFA] px-4 py-3 text-sm font-bold text-[#1F6FB5] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#6BC7F8]"
        >
          {success}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#C9DAEE] pt-6 dark:border-[#1C2B55] sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={handleUseDefault}
          disabled={!canUseDefault}
          className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#C9DAEE] px-6 py-3 text-sm font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`}
        >
          <FiTrash2 aria-hidden="true" />
          {heroCopy.useDefault}
        </button>
        <button
          type="button"
          onClick={handleSaveHeroImage}
          disabled={!canSave}
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#6BC7F8] px-6 py-3 text-sm font-bold text-[#000438] shadow-sm transition-colors hover:bg-[#0A1A6B] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#F7FAFF] ${focusRing}`}
        >
          <FiSave aria-hidden="true" />
          {saving ? heroCopy.saving : heroCopy.save}
        </button>
      </div>
    </section>
  );
}
