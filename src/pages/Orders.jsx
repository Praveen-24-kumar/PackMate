
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Search,
  ShoppingBag,
  ChevronRight,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  CalendarDays,
  ArrowRight,
  PackageCheck,
  RefreshCw,
} from "lucide-react";

const DEMO_ORDERS = [
  {
    id: "PM10458231",
    date: "23/11/2026",
    status: "Delivered",
    payment: "Online / Paid",
    total: 2499,
    items: [
      { name: "Tamper Proof Courier Bags", quantity: 100, price: 4.49 },
      { name: "Packaging Tape", quantity: 10, price: 45 },
    ],
  },
  {
    id: "PM10457110",
    date: "18/11/2026",
    status: "Shipped",
    payment: "Online / Paid",
    total: 3899,
    items: [{ name: "Bubble Wrap Roll", quantity: 5, price: 779.8 }],
  },
];

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getOrders = () => {
  try {
    const savedOrders = JSON.parse(
      localStorage.getItem("packmate_orders") || "[]"
    );

    const lastOrder = JSON.parse(
      localStorage.getItem("last_order") || "null"
    );

    const orders = Array.isArray(savedOrders) ? [...savedOrders] : [];

    // Include last_order if it is not already in packmate_orders.
    if (lastOrder) {
      const lastId = String(lastOrder.id || lastOrder.orderId || "");

      const alreadyExists = orders.some(
        (order) =>
          String(order.id || order.orderId || "") === lastId
      );

      if (lastId && !alreadyExists) {
        orders.unshift(lastOrder);
      }
    }

    return orders.length
      ? orders.sort(
          (a, b) =>
            new Date(b.createdAt || b.date || 0) -
            new Date(a.createdAt || a.date || 0)
        )
      : DEMO_ORDERS;
  } catch (error) {
    console.error("Unable to load orders:", error);
    return DEMO_ORDERS;
  }
};

const getStatus = (order) =>
  String(order.orderStatus || order.status || "Pending");

const getStatusStyle = (status) => {
  const value = status.toLowerCase();

  if (value.includes("deliver")) {
    return {
      color: "text-green-700",
      bg: "bg-green-50",
      icon: CheckCircle2,
    };
  }

  if (value.includes("cancel")) {
    return {
      color: "text-red-600",
      bg: "bg-red-50",
      icon: XCircle,
    };
  }

  if (value.includes("ship") || value.includes("out for")) {
    return {
      color: "text-blue-700",
      bg: "bg-blue-50",
      icon: Truck,
    };
  }

  if (value.includes("pack")) {
    return {
      color: "text-purple-700",
      bg: "bg-purple-50",
      icon: PackageCheck,
    };
  }

  return {
    color: "text-orange-700",
    bg: "bg-orange-50",
    icon: Clock3,
  };
};

const getOrderDate = (order) => {
  if (order.date) return order.date;

  if (order.createdAt) {
    return new Date(order.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  return "Date unavailable";
};

const getOrderTotal = (order) =>
  Number(order.total ?? order.totalAmount ?? 0);

const getOrderItems = (order) => {
  if (!Array.isArray(order.items)) return [];

  return order.items.map((item) =>
    typeof item === "string"
      ? { name: item, quantity: 1, price: 0 }
      : item
  );
};

export default function Orders() {
  const [orders, setOrders] = useState(getOrders);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    const refreshOrders = () => setOrders(getOrders());

    window.addEventListener("storage", refreshOrders);
    window.addEventListener("packmate-orders-updated", refreshOrders);

    return () => {
      window.removeEventListener("storage", refreshOrders);
      window.removeEventListener("packmate-orders-updated", refreshOrders);
    };
  }, []);

  const filters = ["All", "Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const id = String(order.id || order.orderId || "");
      const status = getStatus(order).toLowerCase();

      const matchesSearch =
        id.toLowerCase().includes(search.toLowerCase()) ||
        getOrderItems(order).some((item) =>
          String(item.name || item.title || "")
            .toLowerCase()
            .includes(search.toLowerCase())
        );

      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Processing"
          ? status === "processing" || status === "confirmed" || status === "packed"
          : status === activeFilter.toLowerCase());

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  const totalOrders = orders.length;

  const deliveredOrders = orders.filter((order) =>
    getStatus(order).toLowerCase().includes("deliver")
  ).length;

  const pendingOrders = orders.filter((order) => {
    const status = getStatus(order).toLowerCase();
    return (
      status === "pending" ||
      status === "confirmed" ||
      status === "processing" ||
      status === "packed"
    );
  }).length;

  const totalSpent = orders.reduce(
    (sum, order) => sum + getOrderTotal(order),
    0
  );

  return (
    <div className="min-h-screen bg-[#f1f3f6] py-5 md:py-8">
      <div className="max-w-6xl mx-auto px-3 md:px-5">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <Link to="/" className="hover:text-[#f0783c]">
            Home
          </Link>
          <ChevronRight size={13} />
          <span className="font-semibold text-gray-800">My Orders</span>
        </div>

        {/* Page Heading */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <p className="text-[11px] font-bold text-[#f0783c] uppercase tracking-wider">
              My Account
            </p>

            <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 mt-1">
              My Orders
            </h1>

            <p className="text-xs md:text-sm text-gray-500 mt-1">
              Track, manage and view all your PackMate orders.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#f0783c] text-white text-sm font-bold hover:bg-[#e5682e] transition"
          >
            <ShoppingBag size={17} />
            Continue Shopping
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 font-medium">Total Orders</p>
              <Package size={19} className="text-[#f0783c]" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mt-2">
              {totalOrders}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 font-medium">Delivered</p>
              <CheckCircle2 size={19} className="text-green-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mt-2">
              {deliveredOrders}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 font-medium">In Progress</p>
              <Truck size={19} className="text-blue-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mt-2">
              {pendingOrders}
            </h2>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500 font-medium">Total Value</p>
              <ShoppingBag size={19} className="text-purple-600" />
            </div>
            <h2 className="text-xl font-extrabold text-gray-900 mt-2">
              {formatPrice(totalSpent)}
            </h2>
          </div>
        </div>

        {/* Orders Section */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

          {/* Search Header */}
          <div className="p-4 md:p-5 border-b border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  All Orders
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  {filteredOrders.length} orders found
                </p>
              </div>

              <div className="relative w-full md:w-80">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Order ID or Product..."
                  className="w-full h-10 pl-10 pr-4 rounded-lg border border-gray-200 bg-gray-50 text-xs outline-none focus:border-[#f0783c] focus:bg-white transition"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 overflow-x-auto mt-5 pb-1">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition ${
                    activeFilter === filter
                      ? "bg-[#f0783c] text-white border-[#f0783c]"
                      : "bg-white text-gray-600 border-gray-200 hover:border-[#f0783c] hover:text-[#f0783c]"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Order List */}
          {filteredOrders.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {filteredOrders.map((order, index) => {
                const id = order.id || order.orderId;
                const status = getStatus(order);
                const statusStyle = getStatusStyle(status);
                const StatusIcon = statusStyle.icon;
                const items = getOrderItems(order);

                const firstItem = items[0];
                const remaining = Math.max(0, items.length - 1);

                return (
                  <div
                    key={id || index}
                    className="p-4 md:p-5 hover:bg-[#fcfcfc] transition"
                  >
                    {/* Order Top */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">
                          Order ID
                        </p>

                        <h3 className="text-sm font-extrabold text-gray-900 mt-1">
                          #{id}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold ${statusStyle.bg} ${statusStyle.color}`}
                        >
                          <StatusIcon size={14} />
                          {status}
                        </span>

                        <Link
                          to={`/orders/${id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#f0783c] hover:text-[#d85d25]"
                        >
                          View Details
                          <ChevronRight size={15} />
                        </Link>
                      </div>
                    </div>

                    {/* Product and Info */}
                    <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col md:flex-row md:items-center gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-16 h-16 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                          {firstItem?.image ? (
                            <img
                              src={firstItem.image}
                              alt={firstItem.name || "Product"}
                              className="w-full h-full object-contain p-1"
                            />
                          ) : (
                            <Package size={27} className="text-gray-300" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-gray-800 line-clamp-2">
                            {firstItem?.name ||
                              firstItem?.title ||
                              "Order Products"}
                          </h4>

                          <p className="text-[11px] text-gray-500 mt-1">
                            Qty: {firstItem?.quantity || 1}
                          </p>

                          {remaining > 0 && (
                            <p className="text-[11px] text-[#f0783c] font-semibold mt-1">
                              + {remaining} more product(s)
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:flex md:items-center gap-4 md:gap-8">
                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold">
                            Order Date
                          </p>
                          <p className="text-xs font-semibold text-gray-700 mt-1 flex items-center gap-1">
                            <CalendarDays size={13} />
                            {getOrderDate(order)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold">
                            Payment
                          </p>
                          <p className="text-xs font-semibold text-gray-700 mt-1">
                            {order.paymentMethod ||
                              order.payment ||
                              "Not specified"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-gray-400 uppercase font-semibold">
                            Total Amount
                          </p>
                          <p className="text-sm font-extrabold text-gray-900 mt-1">
                            {formatPrice(getOrderTotal(order))}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom Link */}
                    <div className="flex justify-end mt-4">
                      <Link
                        to={`/orders/${id}`}
                        className="inline-flex items-center gap-2 text-xs font-bold text-gray-600 hover:text-[#f0783c] transition"
                      >
                        Track Order
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-16 px-5 text-center">
              <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mx-auto">
                <Package size={36} className="text-[#f0783c]" />
              </div>

              <h3 className="text-lg font-extrabold text-gray-900 mt-5">
                No Orders Found
              </h3>

              <p className="text-xs text-gray-500 mt-2 max-w-sm mx-auto">
                {search || activeFilter !== "All"
                  ? "No orders match your search or selected filter."
                  : "You haven't placed any orders yet. Explore our products and place your first order."}
              </p>

              <button
                onClick={() => {
                  setSearch("");
                  setActiveFilter("All");
                }}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#f0783c] mt-4 hover:underline"
              >
                <RefreshCw size={14} />
                Reset Filters
              </button>

              <div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 mt-5 px-6 py-3 bg-[#f0783c] text-white rounded-lg text-sm font-bold hover:bg-[#e5682e] transition"
                >
                  <ShoppingBag size={16} />
                  Start Shopping
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Support */}
        <div className="mt-4 bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-gray-800">
              Need help with your order?
            </h3>
            <p className="text-xs text-gray-500 mt-1">
              Contact our support team for order-related assistance.
            </p>
          </div>

          <Link
            to="/account/support"
            className="shrink-0 text-xs font-bold text-[#f0783c] hover:underline"
          >
            Get Help
          </Link>
        </div>

      </div>
    </div>
  );
}
