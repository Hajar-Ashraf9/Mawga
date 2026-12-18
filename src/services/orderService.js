import { DELIVERY_FEE } from "../config/delivery";

const clone = (value) => JSON.parse(JSON.stringify(value));
const ORDERS_STORAGE_KEY = "mawga_orders";
const ORDER_STATUSES = new Set(["new", "preparing", "on_the_way", "delivered", "cancelled"]);

const ORDER_STATUS_ALIASES = {
  received: "new",
  confirmed: "new",
  placed: "new",
  on_the_way: "on_the_way",
  "on-the-way": "on_the_way",
  onway: "on_the_way",
  out_for_delivery: "on_the_way",
  "out-for-delivery": "on_the_way",
  in_transit: "on_the_way",
  shipped: "on_the_way",
};

export function normalizeOrderStatus(status) {
  const key = String(status ?? "").trim().toLowerCase();
  return ORDER_STATUS_ALIASES[key] ?? key;
}
const PAYMENT_STATUSES = new Set([
  "pending",
  "pending_verification",
  "verified",
  "rejected",
  "cash_on_delivery",
]);

const readOrders = () => {
  let saved;
  try {
    saved = localStorage.getItem(ORDERS_STORAGE_KEY);
  } catch {
    throw new Error("Unable to read orders from browser storage.");
  }

  if (saved === null) return [];

  let orders;
  try {
    orders = JSON.parse(saved);
  } catch {
    throw new Error("Saved order data is invalid.");
  }

  if (
    !Array.isArray(orders) ||
    orders.some((order) => !order || typeof order !== "object" || Array.isArray(order))
  ) {
    throw new Error("Saved order data is invalid.");
  }
  return orders;
};

const writeOrders = (orders) => {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    throw new Error("Unable to save orders to browser storage.");
  }
};

const normalizeOrderNumber = (value) =>
  String(value ?? "")
    .trim()
    .replace(/^#/, "")
    .toLowerCase();

const normalizePhone = (value) => {
  let digits = String(value ?? "").replace(/\D/g, "");
  if (digits.startsWith("0020")) digits = digits.slice(4);
  else if (digits.startsWith("20") && digits.length >= 12) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length > 1) digits = digits.slice(1);
  return digits;
};

export function formatOrderNumber(order) {
  if (order?.orderNumber) return String(order.orderNumber);
  const id = String(order?.id ?? "");
  return id.toLowerCase().startsWith("order-") ? id.slice(-8) : id;
}

export function calculateTotals(subtotal) {
  const safeSubtotal = Number(subtotal) || 0;
  return {
    subtotal: safeSubtotal,
    deliveryFee: DELIVERY_FEE,
    total: safeSubtotal + DELIVERY_FEE,
    hasBreakdown: true,
  };
}

// Old saved orders have no deliveryFee: they keep their stored total only.
export function getOrderBreakdown(order) {
  const total = Number(order?.total) || 0;
  if (typeof order?.deliveryFee === "number" && typeof order?.subtotal === "number") {
    return {
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total,
      hasBreakdown: true,
    };
  }
  return { subtotal: total, deliveryFee: 0, total, hasBreakdown: false };
}

// Sales exclude the delivery fee: subtotal for new orders, total for old ones.
export function getSalesAmount(order) {
  return typeof order?.subtotal === "number"
    ? order.subtotal
    : Number(order?.total) || 0;
}

// For cancelled orders: "none" | "refund" | "verify" (payment wording).
export function getCancelledPaymentState(order) {
  const prepaid = order?.paymentMethod === "wallet" || order?.paymentMethod === "visa";
  if (!prepaid || order?.paymentStatus === "rejected") return "none";
  return order?.paymentStatus === "verified" ? "refund" : "verify";
}

export async function createOrder(order) {
  if (!order || typeof order !== "object" || Array.isArray(order) || !Array.isArray(order.items)) {
    throw new Error("Invalid order data.");
  }

  const orders = readOrders();
  const subtotal = order.items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 0),
    0
  );
  const newOrder = {
    ...clone(order),
    subtotal,
    deliveryFee: DELIVERY_FEE,
    total: subtotal + DELIVERY_FEE,
    id: order.id || `order-${Date.now()}`,
    status: normalizeOrderStatus(order.status || "new"),
    createdAt: order.createdAt || new Date().toISOString(),
  };
  orders.push(newOrder);
  writeOrders(orders);
  return clone(newOrder);
}

export async function getOrders() {
  return clone(readOrders());
}

const matchesOrderNumber = (candidate, normalizedNumber) =>
  [
    candidate.orderNumber,
    candidate.id,
    formatOrderNumber(candidate),
  ]
    .map(normalizeOrderNumber)
    .includes(normalizedNumber);

export async function findOrderByNumber(orderNumber) {
  const normalizedNumber = normalizeOrderNumber(orderNumber);
  if (!normalizedNumber) {
    throw new Error("Order number is required.");
  }

  const order = readOrders().find((candidate) =>
    matchesOrderNumber(candidate, normalizedNumber)
  );
  return order ? clone(order) : null;
}

export async function findOrderByNumberAndPhone(orderNumber, phone) {
  const normalizedNumber = normalizeOrderNumber(orderNumber);
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedNumber || !normalizedPhone) {
    throw new Error("Order number and phone number are required.");
  }

  const order = readOrders().find(
    (candidate) =>
      matchesOrderNumber(candidate, normalizedNumber) &&
      normalizePhone(candidate.phone) === normalizedPhone
  );
  return order ? clone(order) : null;
}

export async function getOrdersByPhone(phone) {
  const normalizedPhone = normalizePhone(phone);
  if (!normalizedPhone) {
    throw new Error("Phone number is required.");
  }

  return clone(
    readOrders().filter(
      (candidate) => normalizePhone(candidate.phone) === normalizedPhone
    )
  );
}

const normalizeCustomerName = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, "")
    .replace(/ـ/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ");

export async function getOrdersByName(name) {
  const normalizedName = normalizeCustomerName(name);
  if (!normalizedName) {
    throw new Error("Customer name is required.");
  }

  return clone(
    readOrders().filter((candidate) =>
      normalizeCustomerName(candidate.customerName).includes(normalizedName)
    )
  );
}

export async function updateOrderStatus(id, status) {
  const normalizedStatus = normalizeOrderStatus(status);
  if (!ORDER_STATUSES.has(normalizedStatus)) throw new Error("Invalid order status.");

  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) throw new Error("Order not found.");

  orders[index] = { ...orders[index], status: normalizedStatus };
  writeOrders(orders);
  return clone(orders[index]);
}

export async function updatePaymentStatus(id, paymentStatus) {
  if (!PAYMENT_STATUSES.has(paymentStatus)) throw new Error("Invalid payment status.");

  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) throw new Error("Order not found.");

  orders[index] = { ...orders[index], paymentStatus };
  writeOrders(orders);
  return clone(orders[index]);
}

export async function updateOrderPaymentProof(id, paymentProof) {
  if (
    typeof paymentProof !== "string" ||
    !/^data:image\/(?:png|jpe?g|webp|gif);base64,/i.test(paymentProof)
  ) {
    throw new Error("A valid image proof is required.");
  }

  const orders = readOrders();
  const index = orders.findIndex((order) => order.id === id);
  if (index === -1) throw new Error("Order not found.");
  if (orders[index].paymentStatus !== "rejected") {
    throw new Error("Payment proof can only be replaced after rejection.");
  }

  orders[index] = {
    ...orders[index],
    paymentProof,
    paymentStatus: "pending_verification",
    paymentProofUpdatedAt: new Date().toISOString(),
  };
  writeOrders(orders);
  return clone(orders[index]);
}
