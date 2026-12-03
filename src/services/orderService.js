const clone = (value) => JSON.parse(JSON.stringify(value));

export async function createOrder(order) {
  return clone({
    ...clone(order),
    id: order.id || `order-${Date.now()}`,
    status: "new",
    createdAt: order.createdAt || new Date().toISOString(),
  });
}

export async function getOrders() {
  return [];
}

export async function updateOrderStatus() {
  throw new Error("Order management is disabled until a secure backend is configured.");
}

export async function updatePaymentStatus() {
  throw new Error("Order management is disabled until a secure backend is configured.");
}
