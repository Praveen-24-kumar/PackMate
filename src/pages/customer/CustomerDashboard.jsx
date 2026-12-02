
import React, { useMemo, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Package,
  Clock,
  PackageCheck,
  Heart,
  ShoppingBag,
  ArrowRight,
  Truck,
  MapPin,
  CalendarDays,
  Eye,
  Search,
  ShoppingCart,
  UserRound,
  ChevronRight,
  RefreshCw,
  ClipboardList,
  CheckCircle2,
  CircleX,
  Box,
} from "lucide-react";

const ORDERS_KEY = "packmate_orders";
const WISHLIST_KEY = "packmate_wishlist";

const readStorage = (key, fallback = []) => {
  try {
    const data = JSON.parse(localStorage.getItem(key) || "null");
    return Array.isArray(data) ? data : fallback;
  } catch {
    return fallback;
  }
};

const readCustomer = () => {
  try {
    return (
      JSON.parse(
        localStorage.getItem("packmate_user") ||
        localStorage.getItem("user") ||
        "null"
      ) || {}
    );
  } catch {
    return {};
  }
};

const getCustomerName = (customer) =>
  customer?.name ||
  customer?.fullName ||
  customer?.firstName ||
  customer?.username ||
  customer?.customerName ||
  "Customer";

const getOrderEmail = (order) =>
  order?.email ||
  order?.customerEmail ||
  order?.userEmail ||
  order?.billingEmail ||
  order?.shippingEmail ||
  "";

const getOrderCustomerName = (order) =>
  order?.customer ||
  order?.customerName ||
  order?.name ||
  order?.userName ||
  order?.billingName ||
  "";

const getOrderId = (order) =>
  order?.orderId ||
  order?.OrderId ||
  order?.id ||
  order?.orderNumber ||
  order?.OrderNumber ||
  "N/A";

const getOrderDate = (order) =>
  order?.date ||
  order?.orderDate ||
  order?.createdAt ||
  order?.created_at ||
  order?.OrderDate ||
  "";

const getOrderAmount = (order) => {
  const amount =
    order?.totalAmount ??
    order?.total ??
    order?.grandTotal ??
    order?.amount ??
    order?.finalAmount ??
    order?.orderTotal ??
    0;

  return Number(amount) || 0;
};

const getOrderStatus = (order) =>
  String(
    order?.status ||
    order?.orderStatus ||
    order?.OrderStatus ||
    "Pending"
  ).toLowerCase();

const getPaymentStatus = (order) =>
  String(
    order?.paymentStatus ||
    order?.payment_status ||
    "Pending"
  ).toLowerCase();

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const value = status.toLowerCase();

  if (["delivered", "completed"].includes(value)) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (["shipped", "in transit", "out for delivery"].includes(value)) {
    return "bg-blue-50 text-blue-700";
  }

  if (["processing", "packed", "confirmed"].includes(value)) {
    return "bg-purple-50 text-purple-700";
  }

  if (["cancelled", "canceled", "rejected", "failed"].includes(value)) {
    return "bg-red-50 text-red-600";
  }

  return "bg-amber-50 text-amber-700";
};

const getStatusLabel = (status) => {
  if (!status) return "Pending";

  return status
    .split(/[\s_-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const getOrderItems = (order) => {
  const items =
    order?.items ||
    order?.products ||
    order?.orderItems ||
    order?.cartItems ||
    [];

  return Array.isArray(items) ? items : [];
};

const getFirstProductName = (order) => {
  const items = getOrderItems(order);

  if (items.length > 0) {
    return (
      items[0]?.name ||
      items[0]?.productName ||
      items[0]?.title ||
      "Product"
    );
  }

  return order?.productName || order?.product || "Order Items";
};

const getProductCount = (order) => {
  const items = getOrderItems(order);

  if (items.length > 0) {
    return items.reduce(
      (total, item) => total + (Number(item.quantity) || 1),
      0
    );
  }

  return Number(order?.quantity) || 1;
};

const getCustomerOrders = (orders, customer) => {
  const email = String(customer?.email || customer?.Email || "")
    .trim()
    .toLowerCase();

  const customerId =
    customer?.id ||
    customer?.customerId ||
    customer?.userId ||
    customer?.CustomerId;

  const name = getCustomerName(customer).trim().toLowerCase();

  if (!email && !customerId && (!name || name === "customer")) {
    return [];
  }

  return orders.filter((order) => {
    const orderEmail = getOrderEmail(order).trim().toLowerCase();

    const orderCustomerId =
      order?.customerId ||
      order?.userId ||
      order?.CustomerId;

    // Email is the strongest matching field.
    if (email && orderEmail) {
      return email === orderEmail;
    }

    // Use customer ID when email is unavailable on the order.
    if (customerId && orderCustomerId) {
      return String(customerId) === String(orderCustomerId);
    }

    // Fallback to customer name when no email or ID is stored.
    const orderName = getOrderCustomerName(order).trim().toLowerCase();

    if (!orderEmail && !orderCustomerId && name !== "customer") {
      return orderName === name;
    }

    return false;
  });
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  bg,
  link,
}) {
  return (
    <Link
      to={link}
      className="group rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-gray-500 sm:text-sm">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-800">
            {value}
          </h3>

          <p className="mt-1 text-[11px] text-gray-400 sm:text-xs">
            {subtitle}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg} ${color}`}
        >
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="text-[11px] font-semibold text-gray-500">
          View Details
        </span>
        <ArrowRight
          size={15}
          className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-[#F0783C]"
        />
      </div>
    </Link>
  );
}

export default function CustomerDashboard() {
  const navigate = useNavigate();

  const [customer] = useState(readCustomer);
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const customerName = getCustomerName(customer);

  const loadDashboardData = () => {
    const allOrders = readStorage(ORDERS_KEY);
    const customerOrders = getCustomerOrders(allOrders, customer);

    setOrders(customerOrders);
    setWishlist(readStorage(WISHLIST_KEY));
  };

  useEffect(() => {
    loadDashboardData();

    const handleStorage = (event) => {
      if (
        !event.key ||
        event.key === ORDERS_KEY ||
        event.key === WISHLIST_KEY
      ) {
        loadDashboardData();
      }
    };

    const handleFocus = () => loadDashboardData();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const stats = useMemo(() => {
    const total = orders.length;

    const pending = orders.filter((order) => {
      const status = getOrderStatus(order);

      return [
        "pending",
        "processing",
        "confirmed",
        "packed",
        "shipped",
        "in transit",
        "out for delivery",
      ].includes(status);
    }).length;

    const delivered = orders.filter((order) =>
      ["delivered", "completed"].includes(getOrderStatus(order))
    ).length;

    return {
      total,
      pending,
      delivered,
      wishlist: wishlist.length,
    };
  }, [orders, wishlist]);

  const recentOrders = useMemo(() => {
    const filtered = orders.filter((order) => {
      const query = search.toLowerCase().trim();

      if (!query) return true;

      return (
        String(getOrderId(order)).toLowerCase().includes(query) ||
        getFirstProductName(order).toLowerCase().includes(query) ||
        getOrderStatus(order).includes(query)
      );
    });

    return [...filtered]
      .sort((a, b) => {
        const dateA = new Date(getOrderDate(a) || 0).getTime();
        const dateB = new Date(getOrderDate(b) || 0).getTime();
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [orders, search]);

  const totalSpent = useMemo(() => {
    return orders
      .filter((order) =>
        ["paid", "completed", "success", "successful"].includes(
          getPaymentStatus(order)
        )
      )
      .reduce((total, order) => total + getOrderAmount(order), 0);
  }, [orders]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadDashboardData();

    setTimeout(() => {
      setRefreshing(false);
    }, 500);
  };

  return (
    <div className="space-y-6">

      {/* WELCOME SECTION */}
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#F0783C] to-[#EA580C] p-5 text-white shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-medium text-white/80">
              CUSTOMER DASHBOARD
            </p>

            <h1 className="text-2xl font-bold sm:text-3xl">
              Hello, {customerName}! 👋
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/85 sm:text-sm">
              Welcome back to PackMate. Manage your orders, track deliveries
              and explore your favourite products from one place.
            </p>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-bold text-[#EA580C] shadow-sm transition hover:bg-orange-50"
            >
              <ShoppingBag size={16} />
              Continue Shopping
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="hidden h-28 w-28 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 lg:flex">
            <ShoppingBag size={52} strokeWidth={1.3} />
          </div>
        </div>
      </section>

      {/* STATS */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-800">
            My Overview
          </h2>

          <button
            type="button"
            onClick={handleRefresh}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-500 transition hover:border-orange-200 hover:text-[#F0783C]"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Orders"
            value={stats.total}
            subtitle="All your orders"
            icon={ShoppingBag}
            color="text-orange-600"
            bg="bg-orange-50"
            link="/account/orders"
          />

          <StatCard
            title="Active Orders"
            value={stats.pending}
            subtitle="Orders in progress"
            icon={Clock}
            color="text-amber-600"
            bg="bg-amber-50"
            link="/account/orders"
          />

          <StatCard
            title="Delivered Orders"
            value={stats.delivered}
            subtitle="Successfully delivered"
            icon={PackageCheck}
            color="text-emerald-600"
            bg="bg-emerald-50"
            link="/account/orders"
          />

          <StatCard
            title="My Wishlist"
            value={stats.wishlist}
            subtitle="Your saved products"
            icon={Heart}
            color="text-pink-600"
            bg="bg-pink-50"
            link="/account/wishlist"
          />
        </div>
      </section>

      {/* SPENDING + QUICK LINKS */}
      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">

        {/* TOTAL SPENDING */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500">
                Total Paid Amount
              </p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {formatCurrency(totalSpent)}
              </h2>

              <p className="mt-1 text-[11px] text-gray-400">
                Based on your paid orders
              </p>
            </div>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <CheckCircle2 size={23} />
            </div>
          </div>
        </div>

        {/* QUICK LINKS */}
        <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm xl:col-span-2">
          <h3 className="mb-4 text-sm font-bold text-gray-800">
            Quick Actions
          </h3>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => navigate("/account/orders")}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 p-3 text-center transition hover:border-orange-200 hover:bg-orange-50"
            >
              <Package size={21} className="text-[#F0783C]" />
              <span className="text-[11px] font-semibold text-gray-600">
                My Orders
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/account/addresses")}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 p-3 text-center transition hover:border-orange-200 hover:bg-orange-50"
            >
              <MapPin size={21} className="text-[#F0783C]" />
              <span className="text-[11px] font-semibold text-gray-600">
                Addresses
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/account/wishlist")}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 p-3 text-center transition hover:border-orange-200 hover:bg-orange-50"
            >
              <Heart size={21} className="text-[#F0783C]" />
              <span className="text-[11px] font-semibold text-gray-600">
                Wishlist
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("/account/profile")}
              className="flex flex-col items-center gap-2 rounded-xl border border-gray-100 p-3 text-center transition hover:border-orange-200 hover:bg-orange-50"
            >
              <UserRound size={21} className="text-[#F0783C]" />
              <span className="text-[11px] font-semibold text-gray-600">
                My Profile
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:px-5">
          <div>
            <h2 className="text-base font-bold text-gray-800">
              Recent Orders
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Check the latest updates on your orders
            </p>
          </div>

          <Link
            to="/account/orders"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#F0783C] hover:underline"
          >
            View All Orders
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* SEARCH */}
        <div className="border-b border-gray-100 p-4">
          <div className="relative max-w-sm">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order ID or product..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-[#fafbfc] pl-9 pr-3 text-xs outline-none transition focus:border-[#F0783C] focus:bg-white"
            />
          </div>
        </div>

        {/* ORDER TABLE */}
        {recentOrders.length > 0 ? (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#f5f6f8] text-[11px] font-bold uppercase tracking-wide text-gray-500">
                    <th className="border-b border-gray-200 px-5 py-3">
                      Order Details
                    </th>
                    <th className="border-b border-gray-200 px-4 py-3">
                      Date
                    </th>
                    <th className="border-b border-gray-200 px-4 py-3">
                      Amount
                    </th>
                    <th className="border-b border-gray-200 px-4 py-3">
                      Payment
                    </th>
                    <th className="border-b border-gray-200 px-4 py-3">
                      Order Status
                    </th>
                    <th className="border-b border-gray-200 px-5 py-3 text-center">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order, index) => {
                    const status = getOrderStatus(order);
                    const payment = getPaymentStatus(order);

                    return (
                      <tr
                        key={getOrderId(order) + index}
                        className="transition hover:bg-[#fafbfc]"
                      >
                        <td className="border-b border-gray-100 px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
                              <Box size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-xs font-bold text-gray-800">
                                #{getOrderId(order)}
                              </p>
                              <p className="mt-1 max-w-[180px] truncate text-[11px] text-gray-400">
                                {getFirstProductName(order)}
                                {" · "}
                                {getProductCount(order)} item(s)
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="border-b border-gray-100 px-4 py-4 text-xs text-gray-600">
                          {formatDate(getOrderDate(order))}
                        </td>

                        <td className="border-b border-gray-100 px-4 py-4 text-xs font-bold text-gray-800">
                          {formatCurrency(getOrderAmount(order))}
                        </td>

                        <td className="border-b border-gray-100 px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                              ["paid", "completed", "success", "successful"].includes(payment)
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {getStatusLabel(payment)}
                          </span>
                        </td>

                        <td className="border-b border-gray-100 px-4 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusStyle(status)}`}
                          >
                            {getStatusLabel(status)}
                          </span>
                        </td>

                        <td className="border-b border-gray-100 px-5 py-4 text-center">
                          <button
                            type="button"
                            onClick={() => navigate("/account/orders")}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 transition hover:bg-cyan-100"
                            title="View Order"
                          >
                            <Eye size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE ORDER CARDS */}
            <div className="space-y-3 p-4 md:hidden">
              {recentOrders.map((order, index) => {
                const status = getOrderStatus(order);

                return (
                  <div
                    key={getOrderId(order) + index}
                    className="rounded-xl border border-gray-100 p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
                          <Package size={19} />
                        </div>

                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-800">
                            #{getOrderId(order)}
                          </p>
                          <p className="mt-1 truncate text-[11px] text-gray-500">
                            {getFirstProductName(order)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${getStatusStyle(status)}`}
                      >
                        {getStatusLabel(status)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
                      <div>
                        <p className="text-[10px] text-gray-400">
                          Order Date
                        </p>
                        <p className="mt-1 text-xs font-semibold text-gray-700">
                          {formatDate(getOrderDate(order))}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-gray-400">Amount</p>
                        <p className="mt-1 text-xs font-bold text-gray-800">
                          {formatCurrency(getOrderAmount(order))}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate("/account/orders")}
                        className="flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-2 text-[11px] font-bold text-[#F0783C]"
                      >
                        View
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <div className="px-5 py-12 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
              <ShoppingBag size={29} />
            </div>

            <h3 className="mt-4 text-sm font-bold text-gray-800">
              {search ? "No Matching Orders Found" : "No Orders Yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-gray-400">
              {search
                ? "Try searching with a different order ID, product name or status."
                : "You haven't placed any orders yet. Explore our products and place your first order."}
            </p>

            {!search && (
              <button
                type="button"
                onClick={() => navigate("/")}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#EA580C]"
              >
                <ShoppingCart size={15} />
                Start Shopping
              </button>
            )}
          </div>
        )}
      </section>

      {/* BOTTOM HELP BANNER */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-orange-100 bg-orange-50/70 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#F0783C] shadow-sm">
            <Truck size={22} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-800">
              Need help with your order?
            </h3>
            <p className="mt-1 text-[11px] text-gray-500">
              Our support team is here to help you.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate("/account/support")}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-200 bg-white px-4 py-2.5 text-xs font-bold text-[#E96D32] transition hover:bg-orange-100"
        >
          Contact Support
          <ArrowRight size={15} />
        </button>
      </section>
    </div>
  );
}
