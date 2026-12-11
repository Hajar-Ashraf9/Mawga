import { useState } from "react";
import fallbackDishImage from "../assets/gallery-seabream.jpg";
import { menuItemsSeed } from "../data/menuItems";

const seedImageById = new Map(
  menuItemsSeed.map((item) => [item.id, item.imageUrl])
);

/**
 * Resolve a dish image URL from the dish object, live menu items, seeded menu,
 * or the default gallery fallback image.
 */
function resolveDishImage(dish, menuImagesById) {
  const directUrl =
    typeof dish?.imageUrl === "string" ? dish.imageUrl.trim() : "";
  if (directUrl) return directUrl;

  const liveUrl = menuImagesById?.get(dish?.id);
  if (typeof liveUrl === "string" && liveUrl.trim()) return liveUrl.trim();

  const seedUrl = seedImageById.get(dish?.id);
  if (typeof seedUrl === "string" && seedUrl.trim()) return seedUrl.trim();

  return fallbackDishImage;
}

/**
 * Lazy-loaded, async-decoded dish thumbnail with gallery image fallback.
 */
export default function DishImage({
  dish,
  menuImagesById,
  alt,
  width,
  height,
  className = "",
  loading = "lazy",
}) {
  const resolvedSrc = resolveDishImage(dish, menuImagesById);
  const [failedSrc, setFailedSrc] = useState(null);
  const src = failedSrc === resolvedSrc ? fallbackDishImage : resolvedSrc;

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={loading}
      decoding="async"
      onError={() => {
        if (src !== fallbackDishImage) {
          setFailedSrc(resolvedSrc);
        }
      }}
      className={className}
    />
  );
}
