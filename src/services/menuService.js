import { menuItemsSeed } from "../data/menuItems";

const MENU_STORAGE_KEY = "mawga_menu_items";
const seedById = new Map(menuItemsSeed.map((item) => [item.id, item]));

const clone = (value) => JSON.parse(JSON.stringify(value));

const syncSeedImages = (items) =>
  items.map((item) => {
    const seed = seedById.get(item.id);
    if (!seed) return item;
    // Keep custom uploaded/external images, but refresh bundled seed asset paths.
    const usesBundledAsset = !item.imageUrl || item.imageUrl.startsWith("/");
    return usesBundledAsset ? { ...item, imageUrl: seed.imageUrl } : item;
  });

const readItems = () => {
  try {
    const saved = localStorage.getItem(MENU_STORAGE_KEY);
    if (saved) return syncSeedImages(JSON.parse(saved));
  } catch {
    // Fall back to seeded data if storage is unavailable or invalid.
  }

  const seededItems = clone(menuItemsSeed);
  writeItems(seededItems);
  return seededItems;
};

const writeItems = (items) => {
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // The in-memory return value still works in restricted contexts.
  }
};

export async function getMenuItems() {
  return clone(readItems());
}

export async function addMenuItem(item) {
  const items = readItems();
  const newItem = {
    ...clone(item),
    id: item.id || `dish-${Date.now()}`,
  };
  items.push(newItem);
  writeItems(items);
  return clone(newItem);
}

export async function updateMenuItem(id, updates) {
  const items = readItems();
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) throw new Error("Menu item not found");

  items[index] = { ...items[index], ...clone(updates), id };
  writeItems(items);
  return clone(items[index]);
}

export async function deleteMenuItem(id) {
  const items = readItems();
  const nextItems = items.filter((item) => item.id !== id);
  writeItems(nextItems);
  return true;
}
