const HERO_IMAGE_STORAGE_KEY = "mawga_hero_image";

export const HERO_IMAGE_KEY = HERO_IMAGE_STORAGE_KEY;

export function getHeroImage() {
  try {
    const value = localStorage.getItem(HERO_IMAGE_STORAGE_KEY);
    return typeof value === "string" && value.startsWith("data:image/")
      ? value
      : null;
  } catch {
    return null;
  }
}

export function saveHeroImage(imageDataUrl) {
  if (
    typeof imageDataUrl !== "string" ||
    !imageDataUrl.startsWith("data:image/")
  ) {
    throw new Error("Invalid hero image.");
  }
  localStorage.setItem(HERO_IMAGE_STORAGE_KEY, imageDataUrl);
  return imageDataUrl;
}

export function removeHeroImage() {
  try {
    localStorage.removeItem(HERO_IMAGE_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage in restricted contexts.
  }
}

export function readImageFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read image."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read image."));
    reader.readAsDataURL(file);
  });
}

export function compressImageFile(file, maxDimension = 1920) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      reject(new Error("Invalid image file."));
      return;
    }

    readImageFileAsDataUrl(file)
      .then((dataUrl) => {
        const image = new Image();
        image.onload = () => {
          try {
            const width = image.width || maxDimension;
            const height = image.height || maxDimension;
            const scale = Math.min(1, maxDimension / Math.max(width, height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(width * scale));
            canvas.height = Math.max(1, Math.round(height * scale));
            const context = canvas.getContext("2d");
            if (!context) throw new Error("Canvas unavailable.");
            context.drawImage(image, 0, 0, canvas.width, canvas.height);
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          } catch (error) {
            reject(error);
          }
        };
        image.onerror = () => reject(new Error("Could not read image."));
        image.src = dataUrl;
      })
      .catch(reject);
  });
}
