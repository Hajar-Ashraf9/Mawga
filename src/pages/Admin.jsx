import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { FiEdit2, FiPlus, FiTrash2 } from "react-icons/fi";
import { translations } from "../data/translations";
import { logoutAdmin } from "../store/authSlice";
import {
  addMenuItem,
  deleteMenuItem,
  getMenuItems,
  updateMenuItem,
} from "../services/menuService";
import {
  getOrders,
  updateOrderStatus,
  updatePaymentStatus,
} from "../services/orderService";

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
  const copy = translations[lang].adminDashboard;
  const paymentCopy = translations[lang].cartPage;
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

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

  const logout = () => {
    dispatch(logoutAdmin());
    navigate("/", { replace: true });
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
      !form.descriptionAr.trim() ||
      !form.descriptionEn.trim() ||
      !form.category ||
      Number(form.price) <= 0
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
  };

  const removeDish = async (item) => {
    const name = lang === "ar" ? item.nameAr : item.nameEn;
    if (!window.confirm(`${copy.deleteConfirm}\n${name}`)) return;
    await deleteMenuItem(item.id);
    await loadItems();
  };

  const toggleAvailable = async (item) => {
    await updateMenuItem(item.id, { available: !item.available });
    await loadItems();
  };

  const changeOrderStatus = async (orderId, status) => {
    await updateOrderStatus(orderId, status);
    setOrders(await getOrders());
  };

  const changePaymentStatus = async (orderId, paymentStatus) => {
    await updatePaymentStatus(orderId, paymentStatus);
    setOrders(await getOrders());
  };

  const formatPrice = (price) =>
    lang === "ar" ? `${price} ج.م` : `${price} EGP`;

  const calculateStats = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    const oneMonthAgo = now.getTime() - 30 * 24 * 60 * 60 * 1000;

    return orders.reduce(
      (acc, order) => {
        if (order.paymentStatus !== "verified") return acc;

        const orderTime = new Date(order.createdAt).getTime();
        const amount = Number(order.total) || 0;

        if (orderTime >= today) {
          acc.today += amount;
        }
        if (orderTime >= oneWeekAgo) {
          acc.week += amount;
        }
        if (orderTime >= oneMonthAgo) {
          acc.month += amount;
        }
        return acc;
      },
      { today: 0, week: 0, month: 0 }
    );
  };

  const stats = calculateStats();

  const getChartData = () => {
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      last7Days.push({
        timestamp: d.getTime(),
        date: d.toLocaleDateString(lang === "ar" ? "ar-EG" : "en-EG", {
          day: "numeric",
          month: "short",
        }),
        amount: 0,
      });
    }

    orders.forEach((order) => {
      if (order.paymentStatus !== "verified") return;
      const orderDate = new Date(order.createdAt);
      orderDate.setHours(0, 0, 0, 0);
      const orderTimestamp = orderDate.getTime();

      const dayData = last7Days.find((d) => d.timestamp === orderTimestamp);
      if (dayData) {
        dayData.amount += Number(order.total) || 0;
      }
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
    if (status === "pending_verification") return copy.paymentPending;
    return copy.paymentUnpaid;
  };

  const focusRing =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F6FB5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7FAFF] dark:focus-visible:ring-[#6BC7F8] dark:focus-visible:ring-offset-[#050B24]";
  const inputClass = `mt-2 w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-base font-normal outline-none transition-colors focus:border-[#1F6FB5] focus:ring-2 focus:ring-[#1F6FB5]/20 dark:border-[#1C2B55] dark:bg-[#050B24] dark:placeholder:text-[#A5B5D6] ${focusRing}`;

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
          <button
            type="button"
            onClick={logout}
            className={`rounded-full border border-[#C9DAEE] px-5 py-2.5 text-sm font-bold text-[#1F6FB5] transition-colors hover:border-[#1F6FB5] hover:bg-[#6BC7F8] hover:text-[#000438] dark:border-[#1C2B55] dark:text-[#6BC7F8] dark:hover:border-[#6BC7F8] dark:hover:bg-[#6BC7F8] dark:hover:text-[#050B24] ${focusRing}`}
          >
            {copy.logout}
          </button>
        </header>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
            <p className="text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.todaySales}
            </p>
            <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
              {formatPrice(stats.today)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
            <p className="text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.weekSales}
            </p>
            <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
              {formatPrice(stats.week)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
            <p className="text-sm font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.monthSales}
            </p>
            <p className="mt-2 font-heading text-3xl font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
              {formatPrice(stats.month)}
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-[#C9DAEE] bg-white p-6 transition-colors dark:border-[#1C2B55] dark:bg-[#0C1636]">
          <h2 className="mb-6 font-heading text-xl font-bold text-[#000438] dark:text-[#EAF2FF]">
            {lang === "ar" ? "تحليل مبيعات آخر 7 أيام" : "Sales Analysis (Last 7 Days)"}
          </h2>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6BC7F8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6BC7F8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#C9DAEE" opacity={0.5} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4A5F85", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#4A5F85", fontSize: 12 }}
                  tickFormatter={(value) => (value >= 1000 ? `${value / 1000}k` : value)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#F7FAFF",
                    border: "1px solid #C9DAEE",
                    borderRadius: "12px",
                    color: "#000438",
                  }}
                  itemStyle={{ color: "#1F6FB5", fontWeight: "bold" }}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  name={lang === "ar" ? "المبيعات" : "Sales"}
                  stroke="#1F6FB5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorAmount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA] p-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {copy.menuTitle}
            </h2>
            <button
              type="button"
              onClick={openAdd}
              className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#6BC7F8] px-5 py-2.5 text-sm font-bold text-[#000438] transition-colors hover:bg-[#0A1A6B] dark:bg-[#6BC7F8] dark:text-[#000438] dark:hover:bg-[#F7FAFF] ${focusRing}`}
            >
              <FiPlus aria-hidden="true" />
              {copy.addDish}
            </button>
          </div>

          {loading ? (
            <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.loading}
            </p>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.empty}
            </p>
          ) : (
            <div className="mt-6 overflow-hidden rounded-xl border border-[#C9DAEE] dark:border-[#1C2B55]">
              <div className="hidden grid-cols-[minmax(0,1fr)_120px_110px_150px] gap-4 border-b border-[#C9DAEE] bg-[#F7FAFF] px-4 py-3 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:bg-[#050B24] dark:text-[#A5B5D6] md:grid">
                <span>{copy.dishNameEn}</span>
                <span>{copy.category}</span>
                <span>{copy.price}</span>
                <span>{copy.available}</span>
              </div>
              <ul className="divide-y divide-[#C9DAEE] dark:divide-[#1C2B55]">
                {items.map((item) => {
                  const name = lang === "ar" ? item.nameAr : item.nameEn;
                  return (
                    <li
                      key={item.id}
                      className="grid gap-4 bg-[#F7FAFF]/60 p-4 dark:bg-[#0C1636]/40 md:grid-cols-[minmax(0,1fr)_120px_110px_150px]"
                    >
                      <div className="min-w-0">
                        <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
                          {name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                          {lang === "ar" ? item.descriptionAr : item.descriptionEn}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                        {copy.categories[item.category]}
                      </span>
                      <span className="font-heading font-bold text-[#000438] dark:text-[#EAF2FF]">
                        {lang === "ar" ? `${item.price} ج.م` : `${item.price} EGP`}
                      </span>
                      <div className="flex flex-wrap items-center gap-2 md:justify-end">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.available}
                          onClick={() => toggleAvailable(item)}
                          className={`relative h-7 w-12 rounded-full border transition-colors ${focusRing} ${
                            item.available
                              ? "border-[#1F6FB5] bg-[#6BC7F8] dark:border-[#6BC7F8] dark:bg-[#6BC7F8]"
                              : "border-[#C9DAEE] bg-[#C9DAEE] dark:border-[#1C2B55] dark:bg-[#1C2B55]"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-5 w-5 rounded-full bg-[#F7FAFF] transition-transform ${
                              lang === "ar"
                                ? item.available
                                  ? "-start-0.5"
                                  : "-start-5"
                                : item.available
                                  ? "start-6"
                                  : "start-1"
                            }`}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`${copy.edit} ${name}`}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9DAEE] text-[#1F6FB5] dark:border-[#1C2B55] dark:text-[#6BC7F8] ${focusRing}`}
                        >
                          <FiEdit2 aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDish(item)}
                          aria-label={`${copy.delete} ${name}`}
                          className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#C9DAEE] text-red-700 dark:border-[#1C2B55] dark:text-red-300 ${focusRing}`}
                        >
                          <FiTrash2 aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>

        <section className="mt-8 rounded-2xl border border-[#C9DAEE] bg-[#E3EEFA] p-4 dark:border-[#1C2B55] dark:bg-[#0C1636] sm:p-6">
          <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
            {copy.ordersTitle}
          </h2>

          {ordersLoading ? (
            <p role="status" className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.ordersLoading}
            </p>
          ) : orders.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
              {copy.ordersEmpty}
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {[...orders]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((order) => (
                  <article
                    key={order.id}
                    className="rounded-xl border border-[#C9DAEE] bg-[#F7FAFF]/70 p-4 dark:border-[#1C2B55] dark:bg-[#050B24]/50 sm:p-5"
                  >
                    <div className="flex flex-col gap-3 border-b border-[#C9DAEE] pb-4 dark:border-[#1C2B55] sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <p className="text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                          {copy.orderNumber} #{order.id.replace("order-", "").slice(-8)}
                        </p>
                        <p className="mt-1 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                        {copy.orderStatus}
                        <select
                          value={order.status}
                          onChange={(event) => changeOrderStatus(order.id, event.target.value)}
                          className={`mt-2 block min-w-44 rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-3 py-2 text-sm font-bold text-[#1F6FB5] outline-none dark:border-[#1C2B55] dark:bg-[#0C1636] dark:text-[#6BC7F8] ${focusRing}`}
                        >
                          {Object.entries(statusLabels).map(([status, label]) => (
                            <option key={status} value={status}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.55fr)]">
                      <div>
                        <h3 className="font-heading text-lg font-bold text-[#000438] dark:text-[#EAF2FF]">
                          {copy.customer}: {order.customerName}
                        </h3>
                        <dl className="mt-3 space-y-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                          <div>
                            <dt className="inline font-bold">{copy.phone}: </dt>
                            <dd className="inline" dir="ltr">{order.phone}</dd>
                          </div>
                          <div>
                            <dt className="inline font-bold">{copy.address}: </dt>
                            <dd className="inline">{order.address}</dd>
                          </div>
                          {order.notes && (
                            <div>
                              <dt className="inline font-bold">{copy.notes}: </dt>
                              <dd className="inline">{order.notes}</dd>
                            </div>
                          )}
                        </dl>
                        <div className="mt-4 rounded-xl border border-[#C9DAEE] p-3 dark:border-[#1C2B55]">
                          <p className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                            {copy.paymentTitle}
                          </p>
                          <dl className="mt-2 space-y-2 text-sm text-[#4A5F85] dark:text-[#A5B5D6]">
                            <div>
                              <dt className="inline font-bold">{copy.paymentMethod}: </dt>
                              <dd className="inline">{getPaymentMethodLabel(order.paymentMethod)}</dd>
                            </div>
                            {order.paymentReference && (
                              <div>
                                <dt className="inline font-bold">{copy.paymentReference}: </dt>
                                <dd className="inline" dir="ltr">{order.paymentReference}</dd>
                              </div>
                            )}
                            {order.paymentMethod === "wallet" && (
                              <>
                                <div>
                                  <dt className="inline font-bold">{paymentCopy.walletProviderLabel}: </dt>
                                  <dd className="inline">{getPaymentProviderLabel(order.paymentProvider)}</dd>
                                </div>
                                <div>
                                  <dt className="inline font-bold">{paymentCopy.walletMobileLabel}: </dt>
                                  <dd className="inline" dir="ltr">{order.walletMobile}</dd>
                                </div>
                              </>
                            )}
                            <div>
                              <dt className="inline font-bold">{copy.paymentStatusTitle}: </dt>
                              <dd
                                className={`inline font-bold ${
                                  order.paymentStatus === "verified"
                                    ? "text-[#1F6FB5] dark:text-[#6BC7F8]"
                                    : "text-amber-700 dark:text-amber-300"
                                }`}
                              >
                                {getPaymentStatusLabel(order.paymentStatus)}
                              </dd>
                            </div>
                          </dl>
                          {order.paymentProof && (
                            <div className="mt-3">
                              <p className="text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                                {paymentCopy.paymentProofPreview}
                              </p>
                              <img
                                src={order.paymentProof}
                                alt={paymentCopy.paymentProofPreview}
                                className="mt-2 max-h-56 w-full rounded-xl border border-[#C9DAEE] object-contain dark:border-[#1C2B55]"
                              />
                            </div>
                          )}
                          <div className="mt-3 flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => changePaymentStatus(order.id, "verified")}
                                className={`rounded-full bg-[#6BC7F8] px-4 py-2 text-xs font-bold text-[#000438] dark:bg-[#6BC7F8] dark:text-[#000438] ${focusRing}`}
                              >
                                {copy.verifyPayment}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  changePaymentStatus(
                                    order.id,
                                    order.paymentMethod === "cash"
                                      ? "pending"
                                      : "pending_verification"
                                  )
                                }
                                className={`rounded-full border border-[#C9DAEE] px-4 py-2 text-xs font-bold text-[#4A5F85] dark:border-[#1C2B55] dark:text-[#A5B5D6] ${focusRing}`}
                              >
                                {copy.rejectPayment}
                              </button>
                            </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                          {copy.orderItems}
                        </h4>
                        <ul className="mt-2 space-y-2">
                          {order.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-start justify-between gap-3 text-sm text-[#4A5F85] dark:text-[#A5B5D6]"
                            >
                              <span>{item.name} × {item.qty}</span>
                              <span className="shrink-0 font-bold text-[#1F6FB5] dark:text-[#6BC7F8]">
                                {formatPrice(item.price * item.qty)}
                              </span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-4 border-t border-[#C9DAEE] pt-3 font-heading text-xl font-bold text-[#000438] dark:border-[#1C2B55] dark:text-[#EAF2FF]">
                          {copy.orderTotal}: <span className="text-[#1F6FB5] dark:text-[#6BC7F8]">{formatPrice(order.total)}</span>
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
            </div>
          )}
        </section>
      </div>

      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingId ? copy.editDish : copy.addDish}
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#050B24]/75 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={submitDish}
            className="my-6 w-full max-w-2xl rounded-3xl border border-[#C9DAEE] bg-[#F7FAFF] p-5 shadow-2xl dark:border-[#1C2B55] dark:bg-[#050B24] sm:p-7"
          >
            <h2 className="font-heading text-2xl font-bold text-[#000438] dark:text-[#EAF2FF]">
              {editingId ? copy.editDish : copy.addDish}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                {copy.dishNameAr}
                <input name="nameAr" value={form.nameAr} onChange={updateField} required className={inputClass} dir="rtl" />
              </label>
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                {copy.dishNameEn}
                <input name="nameEn" value={form.nameEn} onChange={updateField} required className={inputClass} dir="ltr" />
              </label>
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                {copy.descriptionAr}
                <textarea name="descriptionAr" value={form.descriptionAr} onChange={updateField} rows="3" required className={inputClass} dir="rtl" />
              </label>
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                {copy.descriptionEn}
                <textarea name="descriptionEn" value={form.descriptionEn} onChange={updateField} rows="3" required className={inputClass} dir="ltr" />
              </label>
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                {copy.price}
                <input name="price" type="number" min="1" step="1" value={form.price} onChange={updateField} required className={inputClass} />
              </label>
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                {copy.category}
                <select name="category" value={form.category} onChange={updateField} className={inputClass}>
                  {Object.entries(copy.categories).map(([id, title]) => (
                    <option key={id} value={id}>{title}</option>
                  ))}
                </select>
              </label>
              <label className="text-sm font-bold text-[#000438] dark:text-[#EAF2FF] sm:col-span-2">
                {copy.imageUrl}
                <input name="imageUrl" value={form.imageUrl} onChange={updateField} className={inputClass} placeholder="https://" dir="ltr" />
              </label>
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-[#000438] dark:text-[#EAF2FF]">
                  {copy.uploadImage}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className={`mt-2 block w-full rounded-xl border border-[#C9DAEE] bg-[#F7FAFF] px-3 py-2 text-sm file:me-3 file:rounded-full file:border-0 file:bg-[#6BC7F8] file:px-4 file:py-2 file:text-sm file:font-bold file:text-[#000438] dark:border-[#1C2B55] dark:bg-[#050B24] dark:file:bg-[#6BC7F8] dark:file:text-[#050B24] ${focusRing}`}
                  />
                </label>
                {form.imageUrl && (
                  <div className="mt-4 flex items-end gap-4">
                    <div>
                      <p className="mb-2 text-xs font-bold text-[#4A5F85] dark:text-[#A5B5D6]">
                        {copy.imagePreview}
                      </p>
                      <img
                        src={form.imageUrl}
                        alt={copy.imagePreview}
                        className="h-28 w-40 rounded-xl border border-[#C9DAEE] object-cover dark:border-[#1C2B55]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => setForm((current) => ({ ...current, imageUrl: "" }))}
                      className={`rounded-full border border-[#C9DAEE] px-4 py-2 text-sm font-bold text-red-700 dark:border-[#1C2B55] dark:text-red-300 ${focusRing}`}
                    >
                      {copy.removeImage}
                    </button>
                  </div>
                )}
              </div>
              <label className="flex items-center gap-3 text-sm font-bold text-[#000438] dark:text-[#EAF2FF] sm:col-span-2">
                <input
                  name="available"
                  type="checkbox"
                  checked={form.available}
                  onChange={updateField}
                  className={`h-5 w-5 rounded border-[#C9DAEE] accent-[#1F6FB5] dark:accent-[#6BC7F8] ${focusRing}`}
                />
                {copy.available}
              </label>
            </div>
            {error && (
              <p role="alert" className="mt-4 text-sm font-bold text-red-700 dark:text-red-300">
                {error}
              </p>
            )}
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className={`rounded-full border border-[#C9DAEE] px-6 py-3 text-sm font-bold text-[#1F6FB5] dark:border-[#1C2B55] dark:text-[#6BC7F8] ${focusRing}`}
              >
                {copy.cancel}
              </button>
              <button
                type="submit"
                className={`rounded-full bg-[#6BC7F8] px-6 py-3 text-sm font-bold text-[#000438] dark:bg-[#6BC7F8] dark:text-[#000438] ${focusRing}`}
              >
                {copy.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
