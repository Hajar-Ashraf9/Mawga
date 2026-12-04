const clone = (value) => JSON.parse(JSON.stringify(value));
const ORDERS_STORAGE_KEY = "mawga_orders";

const readOrders = () => {
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Return an empty list if storage is unavailable or invalid.
  }
  return [];
};

const writeOrders = (orders) => {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // The in-memory result still works in restricted contexts.
  }
};

export async function createOrder(order) {
  const orders = readOrders();
  const newOrder = {
    ...clone(order),
    id: order.id || `order-${Date.now()}`,
    status: order.status || "new",
    createdAt: order.createdAt || new Date().toISOString(),
  };
  orders.push(newOrder);
  writeOrders(orders);
  return clone(newOrder);
}

export async function getOrders() {
  return clone(readOrders());
}

export async function updateOrderStatus(id, status) {
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) throw new Error("Order not found");

  orders[index] = { ...orders[index], status };
  writeOrders(orders);
  return clone(orders[index]);
}

export async function updatePaymentStatus(id, paymentStatus) {
  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) throw new Error("Order not found");

  orders[index] = { ...orders[index], paymentStatus };
  writeOrders(orders);
  return clone(orders[index]);
}
