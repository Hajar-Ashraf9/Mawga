import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { FiGlobe, FiMoon, FiSun } from "react-icons/fi";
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
  updateOrderStatus,
  updatePaymentStatus,
} from "../services/orderService";
import MenuTab from "../components/admin/MenuTab";
import OrdersTab from "../components/admin/OrdersTab";
import OverviewTab from "../components/admin/OverviewTab";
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
  const copy = translations[lang].adminDashboard;
  const paymentCopy = translations[lang].cartPage;
  const [activeTab, setActiveTab] = useState("overview");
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
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";
  const inputClass = `mt-2 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#1F6FB5] focus:ring-2 focus:ring-[#1F6FB5]/20 dark:border-[#1C2B55] dark:bg-[#050B24] dark:placeholder:text-[#A5B5D6] ${focusRing}`;
  const tabs = [
    ["overview", copy.tabs.overview],
    ["orders", copy.tabs.orders],
    ["menu", copy.tabs.menu],
  ];

  return (
    <main className="min-h-screen bg-[#F7FAFF] px-4 py-8 transition-colors duration-300 dark:bg-[#050B24] sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold tracking-wide text-[#1F6FB5] dark:text-[#6BC7F8]">
              Mawga
            </p>
            <h1 className="mt-1 font-heading text-3xl font-bold text-[#000438] dark:text-[#EAF2FF] sm:text-4xl">
              {copy.title}
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(toggleLanguage())}
              aria-label={publicNavCopy.switchLang}
              title={publicNavCopy.switchLang}
              className={`inline-flex h-10 items-center gap-1.5 rounded-full border border-[#C9DAEE] px-3 text-sm font-bold text-[#000438] transition-colors hover:border-[#1F6FB5] hover:text-[#1F6FB5] dark:border-[#1C2B55] dark:text-[#EAF2FF] dark:hover:border-[#6BC7F8] dark:hover:text-[#6BC7F8] ${focusRing}`}
            >
              <FiGlobe aria-hidden="true" className="text-[#1F6FB5] dark:text-[#6BC7F8]" />
              <span>{publicNavCopy.langBadge}</span>
            </button>
            <button
              type="button"
              onClick={() => dispatch(toggleTheme())}
              aria-label={mode === "light" ? publicNavCopy.switchToDark : publicNavCopy.switchToLight}
              title={mode === "light" ? publicNavCopy.switchToDark : publicNavCopy.switchToLight}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#C9DAEE] text-lg text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#E3EEFA] dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#0C1636] ${focusRing}`}
            >
              {mode === "light" ? <FiMoon aria-hidden="true" /> : <FiSun aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={logout}
              className={`rounded-full border border-[#C9DAEE] px-5 py-2.5 text-sm font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`}
            >
              {copy.logout}
            </button>
          </div>
        </header>

        <nav
          role="tablist"
          aria-label={copy.title}
          className="mt-8 flex gap-2 overflow-x-auto border-b border-[#C9DAEE] dark:border-[#1C2B55]"
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            const tabIds = ["overview", "orders", "menu"];
            const currentIndex = tabIds.indexOf(activeTab);
            const nextIndex =
              event.key === "Home"
                ? 0
                : event.key === "End"
                  ? tabIds.length - 1
                  : event.key === "ArrowRight"
                    ? lang === "ar"
                      ? (currentIndex - 1 + tabIds.length) % tabIds.length
                      : (currentIndex + 1) % tabIds.length
                    : lang === "ar"
                      ? (currentIndex + 1) % tabIds.length
                      : (currentIndex - 1 + tabIds.length) % tabIds.length;
            const nextTab = tabIds[nextIndex];
            setActiveTab(nextTab);
            document.getElementById(`admin-tab-${nextTab}`)?.focus();
          }}
        >
          {tabs.map(([tab, label]) => (
            <button
              key={tab}
              id={`admin-tab-${tab}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              aria-controls="admin-tab-panel"
              tabIndex={activeTab === tab ? 0 : -1}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 rounded-t-xl px-5 py-3 text-sm font-bold transition-colors ${focusRing} ${
                activeTab === tab
                  ? "bg-[#E3EEFA] text-[#000438] dark:bg-[#0C1636] dark:text-[#EAF2FF]"
                  : "text-[#4A5F85] hover:bg-[#E3EEFA]/70 dark:text-[#A5B5D6] dark:hover:bg-[#0C1636]/70"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div
          id="admin-tab-panel"
          role="tabpanel"
          aria-labelledby={`admin-tab-${activeTab}`}
          className="mt-8"
        >
          {activeTab === "overview" && (
            <OverviewTab
              stats={stats}
              chartData={chartData}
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
  );
}
