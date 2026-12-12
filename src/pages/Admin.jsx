import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  FiAward,
  FiClipboard,
  FiClock,
  FiGlobe,
  FiHome,
  FiList,
  FiLogOut,
  FiMenu,
  FiMoon,
  FiSun,
  FiX,
} from "react-icons/fi";
import { translations } from "../data/translations";
import { logoutAdmin } from "../store/authSlice";
import { toggleLanguage } from "../store/languageSlice";
import { toggleTheme } from "../store/themeSlice";
import {
  addMenuItem,
  deleteMenuItem,
  getMenuItems,
  updateMenuItem,
} from "../services/menuService";
import {
  formatOrderNumber,
  getOrders,
  normalizeOrderStatus,
  updateOrderStatus,
  updatePaymentStatus,
} from "../services/orderService";
import MenuTab from "../components/admin/MenuTab";
import OrdersTab from "../components/admin/OrdersTab";
import OverviewTab from "../components/admin/OverviewTab";
import TopDishesTab from "../components/admin/TopDishesTab";
import RecentOrdersTab from "../components/admin/RecentOrdersTab";
import DishForm from "../components/admin/DishForm";
import ConfirmDialog from "../components/admin/ConfirmDialog";
import Toast from "../components/admin/Toast";

const emptyForm = {
  nameAr: "",
  nameEn: "",
  descriptionAr: "",
  descriptionEn: "",
  price: "",
  category: "grills",
  imageUrl: "",
  available: true,
};

export default function Admin() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const lang = useSelector((state) => state.language.lang);
  const mode = useSelector((state) => state.theme.mode);
  const publicNavCopy = translations[lang].nav;
  const brandName = translations[lang].brand;
  const copy = translations[lang].adminDashboard;
  const paymentCopy = translations[lang].cartPage;
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [confirmation, setConfirmation] = useState(null);
  const [toast, setToast] = useState("");
  const toastTimeoutRef = useRef(null);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(""), 3200);
  };

  const loadItems = async () => {
    setLoading(true);
    try {
      setItems(await getMenuItems());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([getMenuItems(), getOrders()])
      .then(([menuItems, orderItems]) => {
        if (active) {
          setItems(menuItems);
          setOrders(orderItems);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
          setOrdersLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const refreshOrders = async () => {
      setOrdersLoading(true);
      try {
        setOrders(await getOrders());
      } finally {
        setOrdersLoading(false);
      }
    };

    const handleStorage = (event) => {
      if (event.key === "mawga_orders") {
        void refreshOrders();
      }
    };
    const handleFocus = () => {
      void refreshOrders();
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    document.addEventListener("visibilitychange", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      document.removeEventListener("visibilitychange", handleFocus);
    };
  }, []);

  useEffect(
    () => () => window.clearTimeout(toastTimeoutRef.current),
    []
  );

  useEffect(() => {
    if (!sidebarOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [sidebarOpen]);

  const logout = () => {
    dispatch(logoutAdmin());
    navigate("/AdminLogin", { replace: true });
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setFormOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      descriptionAr: item.descriptionAr,
      descriptionEn: item.descriptionEn,
      price: String(item.price),
      category: item.category,
      imageUrl: item.imageUrl || "",
      available: item.available,
    });
    setError("");
    setFormOpen(true);
  };

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
      setError(copy.uploadError);
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const maxSize = 1200;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        setForm((current) => ({
          ...current,
          imageUrl: canvas.toDataURL("image/jpeg", 0.82),
        }));
        setError("");
      };
      image.onerror = () => setError(copy.uploadError);
      image.src = reader.result;
    };
    reader.onerror = () => setError(copy.uploadError);
    reader.readAsDataURL(file);
  };

  const submitDish = async (event) => {
    event.preventDefault();
    if (
      !form.nameAr.trim() ||
      !form.nameEn.trim() ||
      !form.category ||
      Number(form.price) <= 0 ||
      (form.imageUrl.trim() &&
        !form.imageUrl.startsWith("data:image/") &&
        !/^https?:\/\/.+/i.test(form.imageUrl.trim()))
    ) {
      setError(copy.validationError);
      return;
    }

    const dish = {
      ...form,
      price: Number(form.price),
    };

    if (editingId) {
      await updateMenuItem(editingId, dish);
    } else {
      await addMenuItem(dish);
    }
    setFormOpen(false);
    setEditingId(null);
    setError("");
    await loadItems();
    showToast(copy.toastDishSaved);
  };

  const removeDish = (item) => {
    setConfirmation({
      type: "dish",
      item,
      title: copy.confirmDeleteTitle,
      message: `${copy.confirmDeleteMessage}\n${lang === "ar" ? item.nameAr : item.nameEn}`,
    });
  };

  const toggleAvailable = async (item) => {
    await updateMenuItem(item.id, { available: !item.available });
    await loadItems();
    showToast(copy.toastAvailability);
  };

  const changeOrderStatus = (orderId, status) => {
    if (status === "cancelled") {
      setConfirmation({
        type: "cancel-order",
        orderId,
        title: copy.confirmCancelTitle,
        message: copy.confirmCancelMessage,
      });
      return;
    }
    void updateOrderStatus(orderId, status).then(async () => {
      setOrders(await getOrders());
      showToast(copy.toastOrderStatus);
    });
  };

  const changePaymentStatus = async (orderId, paymentStatus) => {
    try {
      await updatePaymentStatus(orderId, paymentStatus);
      setOrders(await getOrders());
      showToast(copy.toastPaymentStatus);
    } catch {
      showToast(copy.toastOrderUpdateError);
    }
  };

  const formatPrice = (price) =>
    lang === "ar" ? `${price} ج.م` : `${price} EGP`;

  const calculateStats = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    return orders.reduce(
      (acc, order) => {
        if (order.status !== "delivered") return acc;

        const orderTime = new Date(order.createdAt).getTime();
        const amount = Number(order.total) || 0;

        if (orderTime >= today) acc.today += amount;
        if (orderTime >= today) acc.todayCount += 1;
        if (orderTime >= oneWeekAgo) acc.week += amount;
        if (orderTime >= oneWeekAgo) acc.weekCount += 1;
        if (orderTime >= monthStart) acc.month += amount;
        if (orderTime >= monthStart) acc.monthCount += 1;
        return acc;
      },
      { today: 0, todayCount: 0, week: 0, weekCount: 0, month: 0, monthCount: 0 }
    );
  };

  const stats = calculateStats();

  const getChartData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      last7Days.push({
        timestamp: date.getTime(),
        date: date.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-EG", {
          day: "numeric",
          month: "short",
        }),
        amount: 0,
      });
    }

    orders.forEach((order) => {
      if (order.status !== "delivered") return;
      const orderDate = new Date(order.createdAt);
      orderDate.setHours(0, 0, 0, 0);
      const dayData = last7Days.find((day) => day.timestamp === orderDate.getTime());
      if (dayData) dayData.amount += Number(order.total) || 0;
    });

    return last7Days;
  };

  const chartData = getChartData();

  const formatDate = (createdAt) =>
    new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-EG", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(createdAt));

  const statusLabels = {
    new: copy.statusNew,
    preparing: copy.statusPreparing,
    on_the_way: copy.statusOnTheWay,
    delivered: copy.statusDelivered,
    cancelled: copy.statusCancelled,
  };

  const itemsById = new Map(items.map((menuItem) => [menuItem.id, menuItem]));

  const getTopDishes = () => {
    const dishMap = new Map();
    orders.forEach((order) => {
      if (order.status !== "delivered" || !Array.isArray(order.items)) return;
      order.items.forEach((orderItem) => {
        const key = orderItem.id || orderItem.name;
        if (!key) return;
        const qty = Number(orderItem.qty) || 0;
        const sales = (Number(orderItem.price) || 0) * qty;
        const matchedMenuDish = orderItem.id ? itemsById.get(orderItem.id) : null;
        const displayName = matchedMenuDish
          ? lang === "ar"
            ? matchedMenuDish.nameAr
            : matchedMenuDish.nameEn
          : orderItem.name || "—";
        const existing = dishMap.get(key);
        if (existing) {
          existing.count += qty;
          existing.sales += sales;
        } else {
          dishMap.set(key, {
            id: key,
            name: displayName,
            count: qty,
            sales,
          });
        }
      });
    });
    return Array.from(dishMap.values()).sort(
      (a, b) => b.count - a.count || b.sales - a.sales
    );
  };

  const allTopDishes = getTopDishes();
  const topDishes = allTopDishes.slice(0, 5);

  const allRecentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((order) => {
      const normalizedStatus = normalizeOrderStatus(order.status || "new");
      return {
        id: order.id || formatOrderNumber(order),
        orderNumber: formatOrderNumber(order),
        customerName: order.customerName || "—",
        total: order.total,
        status: normalizedStatus,
        statusLabel: statusLabels[normalizedStatus] || copy.statusNew,
        formattedDate: formatDate(order.createdAt),
      };
    });

  const recentOrders = allRecentOrders.slice(0, 5);

  const extraStats = {
    totalMenuItems: items.length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((order) => {
      const normalizedStatus = normalizeOrderStatus(order.status || "new");
      return normalizedStatus !== "delivered" && normalizedStatus !== "cancelled";
    }).length,
  };

  const getPaymentMethodLabel = (method) => {
    if (method === "visa") return lang === "ar" ? "فيزا" : "Visa";
    if (method === "wallet" || ["vodafone", "etisalat", "orange"].includes(method)) {
      return lang === "ar" ? "محفظة موبيل" : "Mobile wallet";
    }
    return lang === "ar" ? "كاش عند الاستلام" : "Cash on delivery";
  };

  const getPaymentProviderLabel = (provider) => {
    if (provider === "vodafone") return paymentCopy.paymentVodafone;
    if (provider === "etisalat") return paymentCopy.paymentEtisalat;
    if (provider === "orange") return paymentCopy.paymentOrange;
    return "-";
  };

  const getPaymentStatusLabel = (status) => {
    if (status === "verified") return copy.paymentVerified;
    if (status === "rejected") return copy.paymentRejected;
    if (status === "cash_on_delivery") return paymentCopy.paymentCashPending;
    if (status === "pending_verification" || status === "pending") return copy.paymentPending;
    return copy.paymentUnpaid;
  };

  const confirmAction = async () => {
    if (!confirmation) return;
    if (confirmation.type === "dish") {
      await deleteMenuItem(confirmation.item.id);
      await loadItems();
      showToast(copy.toastDishDeleted);
    } else if (confirmation.type === "cancel-order") {
      await updateOrderStatus(confirmation.orderId, "cancelled");
      setOrders(await getOrders());
      showToast(copy.toastOrderStatus);
    }
    setConfirmation(null);
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8EE] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#062625]";
  const focusRingSidebar =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF1E0] dark:focus-visible:ring-[#2DD4BF] dark:focus-visible:ring-offset-[#0B3533]";
  const inputClass = `mt-2 w-full rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 dark:border-[#1C4F4B] dark:bg-[#062625] dark:placeholder:text-[#B9D2CC] ${focusRing}`;
  const tabs = [
    { id: "overview", label: copy.tabs.overview, icon: FiHome },
    { id: "top-dishes", label: copy.tabs.topDishes, icon: FiAward },
    { id: "recent-orders", label: copy.tabs.recentOrders, icon: FiClock },
    { id: "orders", label: copy.tabs.orders, icon: FiClipboard },
    { id: "menu", label: copy.tabs.menu, icon: FiList },
  ];

  const handleTabKeyDown = (event) => {
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const tabIds = tabs.map((tab) => tab.id);
    const currentIndex = tabIds.indexOf(activeTab);
    let nextIndex = currentIndex;
    if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabIds.length - 1;
    } else if (event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % tabIds.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + tabIds.length) % tabIds.length;
    } else if (event.key === "ArrowRight") {
      nextIndex =
        lang === "ar"
          ? (currentIndex - 1 + tabIds.length) % tabIds.length
          : (currentIndex + 1) % tabIds.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex =
        lang === "ar"
          ? (currentIndex + 1) % tabIds.length
          : (currentIndex - 1 + tabIds.length) % tabIds.length;
    }
    const nextTab = tabIds[nextIndex];
    setActiveTab(nextTab);
    document.getElementById(`admin-tab-${nextTab}`)?.focus();
  };

  const brandMark = (
    <svg
      viewBox="0 0 36 28"
      fill="none"
      aria-hidden="true"
      className="h-7 w-9 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
    >
      <path
        d="M25 14c-3.5-5-9.5-7.5-16-6.5C11 11 11 17 9 20.5c6.5 1 12.5-1.5 16-6.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 14 3.5 9.5v9L9 14Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="20.5" cy="13.5" r="1.25" fill="currentColor" />
      <path
        d="M27.5 3.5v4.5a2 2 0 0 0 4 0v-.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <div className="min-h-screen bg-[#FFF8EE] text-[#073B3A] transition-colors duration-300 dark:bg-[#062625] dark:text-[#FFF4E6] lg:flex">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E8D8C3] bg-[#FFF1E0]/95 px-4 py-3 backdrop-blur dark:border-[#1C4F4B] dark:bg-[#0B3533]/95 lg:hidden">
        <div className="flex items-center gap-2.5">
          {brandMark}
          <span className="font-heading text-2xl font-bold text-[#073B3A] dark:text-[#FFF4E6]">
            {brandName}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-expanded={sidebarOpen}
          aria-controls="admin-sidebar"
          aria-label={publicNavCopy.toggleMenu}
          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] text-xl text-[#073B3A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] ${focusRingSidebar}`}
        >
          <FiMenu aria-hidden="true" />
        </button>
      </div>

      {/* Mobile drawer backdrop */}
      {sidebarOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#062625]/65 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 start-0 z-50 flex w-64 shrink-0 flex-col justify-between border-e border-[#E8D8C3] bg-[#FFF1E0] p-5 transition-transform duration-300 dark:border-[#1C4F4B] dark:bg-[#0B3533] lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen
            ? "translate-x-0"
            : lang === "ar"
              ? "translate-x-full"
              : "-translate-x-full"
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 pb-6">
            <div className="flex items-center gap-2.5">
              {brandMark}
              <span className="font-heading text-3xl font-bold tracking-wide text-[#073B3A] dark:text-[#FFF4E6]">
                {brandName}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label={publicNavCopy.toggleMenu}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8D8C3] text-lg text-[#5C7A76] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#1C4F4B] dark:text-[#B9D2CC] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] lg:hidden ${focusRingSidebar}`}
            >
              <FiX aria-hidden="true" />
            </button>
          </div>

          <nav
            role="tablist"
            aria-label={copy.title}
            aria-orientation="vertical"
            onKeyDown={handleTabKeyDown}
            className="mt-2 flex flex-col gap-2"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`admin-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="admin-tab-panel"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-start text-sm font-bold transition-colors ${focusRingSidebar} ${
                    isActive
                      ? "bg-[#FF8A65] text-[#073B3A] shadow-sm"
                      : "text-[#5C7A76] hover:bg-[#FFF8EE] hover:text-[#0F766E] dark:text-[#B9D2CC] dark:hover:bg-[#062625]/60 dark:hover:text-[#2DD4BF]"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`shrink-0 text-lg ${
                      isActive
                        ? "text-[#073B3A]"
                        : "text-[#0F766E] dark:text-[#2DD4BF]"
                    }`}
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#E8D8C3] pt-4 dark:border-[#1C4F4B]">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => dispatch(toggleLanguage())}
              aria-label={publicNavCopy.switchLang}
              title={publicNavCopy.switchLang}
              className={`inline-flex h-10 items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-3.5 text-sm font-bold text-[#073B3A] transition-colors hover:border-[#0F766E] hover:text-[#0F766E] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#FFF4E6] dark:hover:border-[#2DD4BF] dark:hover:text-[#2DD4BF] ${focusRingSidebar}`}
            >
              <FiGlobe aria-hidden="true" className="text-[#0F766E] dark:text-[#2DD4BF]" />
              <span>{publicNavCopy.langBadge}</span>
            </button>

            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label={mode === "light" ? publicNavCopy.switchToDark : publicNavCopy.switchToLight}
              title={mode === "light" ? publicNavCopy.switchToDark : publicNavCopy.switchToLight}
              className={`inline-flex h-10 items-center gap-2 rounded-full border border-[#E8D8C3] bg-[#FFF8EE] px-3 text-[#0F766E] transition-colors hover:border-[#0F766E] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#2DD4BF] dark:hover:border-[#2DD4BF] ${focusRingSidebar}`}
            >
              <FiSun
                aria-hidden="true"
                className={`text-base transition-opacity ${mode === "light" ? "opacity-100" : "opacity-45"}`}
              />
              <span className="h-5 w-9 rounded-full bg-[#E8D8C3] p-0.5 transition-colors dark:bg-[#1C4F4B]">
                <span
                  className={`block h-4 w-4 rounded-full bg-[#0F766E] transition-transform dark:bg-[#FF8A65] ${
                    mode === "dark"
                      ? lang === "ar"
                        ? "-translate-x-4"
                        : "translate-x-4"
                      : "translate-x-0"
                  }`}
                />
              </span>
              <FiMoon
                aria-hidden="true"
                className={`text-base transition-opacity ${mode === "dark" ? "opacity-100" : "opacity-45"}`}
              />
            </button>
          </div>

          <button
            type="button"
            onClick={logout}
            className={`flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#E8D8C3] bg-[#FFF8EE] px-4 py-2.5 text-sm font-bold text-[#5C7A76] transition-colors hover:border-[#0F766E] hover:bg-[#FF8A65] hover:text-[#073B3A] dark:border-[#1C4F4B] dark:bg-[#062625] dark:text-[#B9D2CC] dark:hover:border-[#2DD4BF] dark:hover:bg-[#FF8A65] dark:hover:text-[#062625] ${focusRingSidebar}`}
          >
            <FiLogOut aria-hidden="true" className="text-base" />
            <span>{copy.logout}</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-8 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-6xl">
          <header className="mb-8">
            <h1 className="font-heading text-3xl font-bold text-[#073B3A] dark:text-[#FFF4E6] sm:text-4xl">
              {copy.title}
            </h1>
          </header>

          <div
            id="admin-tab-panel"
            role="tabpanel"
            aria-labelledby={`admin-tab-${activeTab}`}
          >
            {activeTab === "overview" && (
              <OverviewTab
                stats={stats}
                chartData={chartData}
                topDishes={topDishes}
                recentOrders={recentOrders}
                extraStats={extraStats}
                copy={copy}
                lang={lang}
                formatPrice={formatPrice}
                onGoToTopDishes={() => setActiveTab("top-dishes")}
                onGoToRecentOrders={() => setActiveTab("recent-orders")}
                focusRing={focusRing}
              />
            )}
            {activeTab === "top-dishes" && (
              <TopDishesTab
                dishes={allTopDishes}
                loading={ordersLoading}
                copy={copy}
                formatPrice={formatPrice}
              />
            )}
            {activeTab === "recent-orders" && (
              <RecentOrdersTab
                orders={allRecentOrders}
                loading={ordersLoading}
                copy={copy}
                formatPrice={formatPrice}
              />
            )}
            {activeTab === "orders" && (
              <OrdersTab
                orders={orders}
                ordersLoading={ordersLoading}
                copy={copy}
                statusLabels={statusLabels}
                formatPrice={formatPrice}
                formatDate={formatDate}
                changeOrderStatus={changeOrderStatus}
                getPaymentMethodLabel={getPaymentMethodLabel}
                getPaymentStatusLabel={getPaymentStatusLabel}
                paymentCopy={paymentCopy}
                getPaymentProviderLabel={getPaymentProviderLabel}
                changePaymentStatus={changePaymentStatus}
                focusRing={focusRing}
              />
            )}
            {activeTab === "menu" && (
              <MenuTab
                items={items}
                loading={loading}
                copy={copy}
                lang={lang}
                toggleAvailable={toggleAvailable}
                openEdit={openEdit}
                removeDish={removeDish}
                openAdd={openAdd}
                focusRing={focusRing}
              />
            )}
          </div>
        </div>

        <ConfirmDialog
          open={Boolean(confirmation)}
          title={confirmation?.title || ""}
          message={confirmation?.message || ""}
          confirmLabel={copy.confirmAction}
          cancelLabel={copy.cancel}
          onConfirm={confirmAction}
          onCancel={() => setConfirmation(null)}
          focusRing={focusRing}
        />
        <Toast toast={toast} />

        {formOpen && (
          <DishForm
            editingId={editingId}
            form={form}
            copy={copy}
            inputClass={inputClass}
            focusRing={focusRing}
            updateField={updateField}
            handleImageUpload={handleImageUpload}
            submitDish={submitDish}
            setFormOpen={setFormOpen}
            setForm={setForm}
            error={error}
          />
        )}
      </main>
    </div>
  );
}
