
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  XCircle,
  Eye,
  MapPin,
  CalendarDays,
  ChevronRight,
  ShoppingBag,
  X,
  RefreshCw,
  CreditCard,
  PackageCheck,
  AlertCircle,
} from "lucide-react";

const ORDERS_KEY = "packmate_orders";

const readOrders = () => {
  try {
    const data = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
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

const getOrderId = (order) =>
  order?.orderId ||
  order?.OrderId ||
  order?.id ||
  order?.orderNumber ||
  order?.OrderNumber ||
  "N/A";

const getOrderEmail = (order) =>
  order?.email ||
  order?.customerEmail ||
  order?.userEmail ||
  order?.billingEmail ||
  order?.shippingEmail ||
  "";

const getOrderName = (order) =>
  order?.customer ||
  order?.customerName ||
  order?.name ||
  order?.userName ||
  order?.billingName ||
  "";

const getOrderDate = (order) =>
  order?.date ||
  order?.orderDate ||
  order?.createdAt ||
  order?.created_at ||
  order?.OrderDate ||
  "";

const getOrderStatus = (order) =>
  String(
    order?.status ||
      order?.orderStatus ||
      order?.OrderStatus ||
      "Pending"
  ).toLowerCase();

const getPaymentStatus = (order) =>
  String(order?.paymentStatus || order?.payment_status || "Pending").toLowerCase();

const getOrderAmount = (order) =>
  Number(
    order?.totalAmount ??
      order?.total ??
      order?.grandTotal ??
      order?.amount ??
      order?.finalAmount ??
      order?.orderTotal ??
      0
  ) || 0;

const getItems = (order) => {
  const items =
    order?.items ||
    order?.products ||
    order?.orderItems ||
    order?.cartItems ||
    [];

  if (Array.isArray(items) && items.length) return items;

  if (order?.productName || order?.product) {
    return [
      {
        name: order.productName || order.product,
        image: order.productImage || order.image,
        quantity: order.quantity || 1,
        price: order.price || order.totalAmount || order.amount || 0,
      },
    ];
  }

  return [];
};

const getProductName = (item) =>
  item?.name ||
  item?.productName ||
  item?.title ||
  item?.ProductName ||
  "Product";

const getProductImage = (item) =>
  item?.image ||
  item?.imageUrl ||
  item?.productImage ||
  item?.thumbnail ||
  item?.Image ||
  "";

const getProductPrice = (item) =>
  Number(
    item?.price ??
      item?.sellingPrice ??
      item?.unitPrice ??
      item?.amount ??
      0
  ) || 0;

const getQuantity = (item) => Number(item?.quantity || item?.qty || 1);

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

const normalizeStatus = (status) =>
  String(status || "Pending")
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .trim();

const getStatusLabel = (status) =>
  String(status || "Pending")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const getStatusStyle = (status) => {
  const value = normalizeStatus(status);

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

const getCustomerOrders = (allOrders, customer) => {
  const email = String(customer?.email || customer?.Email || "")
    .trim()
    .toLowerCase();

  const customerId =
    customer?.id ||
    customer?.customerId ||
    customer?.userId ||
    customer?.CustomerId;

  const name = getCustomerName(customer).trim().toLowerCase();

  if (!email && !customerId && name === "customer") return [];

  return allOrders.filter((order) => {
    const orderEmail = getOrderEmail(order).trim().toLowerCase();

    const orderCustomerId =
      order?.customerId ||
      order?.userId ||
      order?.CustomerId;

    if (email && orderEmail) return email === orderEmail;

    if (customerId && orderCustomerId) {
      return String(customerId) === String(orderCustomerId);
    }

    const orderName = getOrderName(order).trim().toLowerCase();

    if (!orderEmail && !orderCustomerId && name !== "customer") {
      return orderName === name;
    }

    return false;
  });
};

const trackingSteps = [
  {
    label: "Order Placed",
    description: "Your order has been received",
    statuses: [
      "pending",
      "confirmed",
      "processing",
      "packed",
      "shipped",
      "in transit",
      "out for delivery",
      "delivered",
    ],
    icon: ShoppingBag,
  },
  {
    label: "Order Confirmed",
    description: "Your order has been confirmed",
    statuses: [
      "confirmed",
      "processing",
      "packed",
      "shipped",
      "in transit",
      "out for delivery",
      "delivered",
    ],
    icon: CheckCircle2,
  },
  {
    label: "Processing & Packed",
    description: "Your items are being prepared",
    statuses: [
      "processing",
      "packed",
      "shipped",
      "in transit",
      "out for delivery",
      "delivered",
    ],
    icon: Package,
  },
  {
    label: "Shipped",
    description: "Your order is on its way",
    statuses: [
      "shipped",
      "in transit",
      "out for delivery",
      "delivered",
    ],
    icon: Truck,
  },
  {
    label: "Out for Delivery",
    description: "Your order is arriving soon",
    statuses: ["out for delivery", "delivered"],
    icon: MapPin,
  },
  {
    label: "Delivered",
    description: "Your order has been delivered",
    statuses: ["delivered"],
    icon: PackageCheck,
  },
];

function OrderTrackingModal({ order, onClose }) {
  if (!order) return null;

  const status = getOrderStatus(order);
  const cancelled = ["cancelled", "canceled"].includes(status);
  const failed = ["rejected", "failed"].includes(status);

  const activeIndex = trackingSteps.findIndex((step) =>
    step.statuses.includes(status)
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-gray-800">
              Order Tracking
            </h2>
            <p className="mt-1 text-xs text-gray-400">
              Order #{getOrderId(order)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
            aria-label="Close tracking"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5">
          <div className="mb-5 rounded-xl border border-gray-100 bg-gray-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-gray-400">Current Status</p>
                <span
                  className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${getStatusStyle(status)}`}
                >
                  {getStatusLabel(status)}
                </span>
              </div>

              <div className="text-right">
                <p className="text-[11px] text-gray-400">Order Amount</p>
                <p className="mt-1 text-lg font-bold text-gray-800">
                  {formatCurrency(getOrderAmount(order))}
                </p>
              </div>
            </div>
          </div>

          {cancelled || failed ? (
            <div className="rounded-xl border border-red-100 bg-red-50 p-5 text-center">
              <XCircle className="mx-auto text-red-500" size={35} />
              <h3 className="mt-3 text-sm font-bold text-red-700">
                Order {cancelled ? "Cancelled" : "Not Completed"}
              </h3>
              <p className="mt-1 text-xs text-red-600">
                {order?.cancelReason ||
                  "This order is no longer moving through the delivery process."}
              </p>
            </div>
          ) : (
            <div className="py-2">
              {trackingSteps.map((step, index) => {
                const Icon = step.icon;
                const completed = step.statuses.includes(status);
                const current = index === activeIndex;

                return (
                  <div key={step.label} className="relative flex gap-4 pb-7 last:pb-0">
                    {index !== trackingSteps.length - 1 && (
                      <div
                        className={`absolute left-[17px] top-9 h-[calc(100%-12px)] w-0.5 ${
                          completed && index < activeIndex
                            ? "bg-emerald-400"
                            : "bg-gray-200"
                        }`}
                      />
                    )}

                    <div
                      className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? "bg-emerald-100 text-emerald-600"
                          : "bg-gray-100 text-gray-400"
                      }`}
                    >
                      <Icon size={17} />
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm font-bold ${
                            completed ? "text-gray-800" : "text-gray-400"
                          }`}
                        >
                          {step.label}
                        </p>

                        {current && (
                          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[9px] font-bold text-[#E96D32]">
                            CURRENT STATUS
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-gray-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-3 rounded-xl border border-gray-100 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-gray-400">Order Date</p>
              <p className="mt-1 text-xs font-semibold text-gray-700">
                {formatDate(getOrderDate(order))}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-gray-400">Expected Delivery</p>
              <p className="mt-1 text-xs font-semibold text-gray-700">
                {formatDate(
                  order?.expectedDate ||
                    order?.expectedDelivery ||
                    order?.deliveryDate
                )}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-gray-400">Courier</p>
              <p className="mt-1 text-xs font-semibold text-gray-700">
                {order?.courier || order?.courierName || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-gray-400">Tracking ID</p>
              <p className="mt-1 break-all text-xs font-semibold text-gray-700">
                {order?.trackingId || order?.trackingNumber || "Not available"}
              </p>
            </div>
          </div>

          <p className="mt-4 text-[10px] leading-relaxed text-gray-400">
            Tracking progress is based on the order status saved by the store.
            Live courier tracking requires a courier API integration.
          </p>
        </div>
      </div>
    </div>
  );
}

function OrderCard({ order, onTrack, onCancel }) {
  const items = getItems(order);
  const status = getOrderStatus(order);
  const payment = getPaymentStatus(order);

  const canCancel = ["pending", "confirmed"].includes(status);

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 bg-[#fafbfc] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
              Order ID
            </p>
            <p className="mt-1 text-xs font-bold text-gray-800">
              #{getOrderId(order)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
              Order Date
            </p>
            <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-gray-700">
              <CalendarDays size={12} />
              {formatDate(getOrderDate(order))}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
              Total Amount
            </p>
            <p className="mt-1 text-xs font-bold text-gray-800">
              {formatCurrency(getOrderAmount(order))}
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(status)}`}
        >
          {getStatusLabel(status)}
        </span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="space-y-4">
          {items.map((item, index) => {
            const image = getProductImage(item);

            return (
              <div
                key={`${getOrderId(order)}-${index}`}
                className="flex items-center gap-3 sm:gap-4"
              >
                <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50 sm:h-20 sm:w-20">
                  {image ? (
                    <img
                      src={image}
                      alt={getProductName(item)}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <Package size={27} className="text-gray-300" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="line-clamp-2 text-xs font-bold text-gray-800 sm:text-sm">
                    {getProductName(item)}
                  </h3>

                  <p className="mt-1 text-[11px] text-gray-400">
                    Quantity: {getQuantity(item)}
                  </p>

                  {getProductPrice(item) > 0 && (
                    <p className="mt-1 text-xs font-semibold text-gray-700">
                      {formatCurrency(getProductPrice(item))}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-gray-400">Payment:</span>

            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                ["paid", "completed", "success", "successful"].includes(payment)
                  ? "bg-emerald-50 text-emerald-700"
                  : payment === "failed"
                    ? "bg-red-50 text-red-600"
                    : "bg-amber-50 text-amber-700"
              }`}
            >
              {getStatusLabel(payment)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canCancel && (
              <button
                type="button"
                onClick={() => onCancel(order)}
                className="rounded-lg border border-red-200 px-3 py-2 text-[11px] font-bold text-red-500 transition hover:bg-red-50"
              >
                Cancel Order
              </button>
            )}

            <button
              type="button"
              onClick={() => onTrack(order)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F0783C] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#EA580C]"
            >
              <Eye size={14} />
              Track / Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyOrders() {
  const [customer] = useState(readCustomer);
  const [allOrders, setAllOrders] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  const customerOrders = useMemo(
    () => getCustomerOrders(allOrders, customer),
    [allOrders, customer]
  );

  const loadOrders = () => {
    setAllOrders(readOrders());
  };

  useEffect(() => {
    loadOrders();

    const handleStorage = (event) => {
      if (!event.key || event.key === ORDERS_KEY) {
        loadOrders();
      }
    };

    const handleFocus = () => loadOrders();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const counts = useMemo(() => {
    return {
      All: customerOrders.length,
      Pending: customerOrders.filter((order) =>
        ["pending", "confirmed"].includes(getOrderStatus(order))
      ).length,
      Processing: customerOrders.filter((order) =>
        ["processing", "packed"].includes(getOrderStatus(order))
      ).length,
      Shipped: customerOrders.filter((order) =>
        ["shipped", "in transit", "out for delivery"].includes(
          getOrderStatus(order)
        )
      ).length,
      Delivered: customerOrders.filter((order) =>
        ["delivered", "completed"].includes(getOrderStatus(order))
      ).length,
      Cancelled: customerOrders.filter((order) =>
        ["cancelled", "canceled"].includes(getOrderStatus(order))
      ).length,
    };
  }, [customerOrders]);

  const filteredOrders = useMemo(() => {
    let result = [...customerOrders];

    if (activeFilter !== "All") {
      const filterMap = {
        Pending: ["pending", "confirmed"],
        Processing: ["processing", "packed"],
        Shipped: ["shipped", "in transit", "out for delivery"],
        Delivered: ["delivered", "completed"],
        Cancelled: ["cancelled", "canceled"],
      };

      const allowed = filterMap[activeFilter] || [];
      result = result.filter((order) =>
        allowed.includes(getOrderStatus(order))
      );
    }

    const query = search.trim().toLowerCase();

    if (query) {
      result = result.filter((order) => {
        const items = getItems(order);

        return (
          String(getOrderId(order)).toLowerCase().includes(query) ||
          getOrderStatus(order).includes(query) ||
          items.some((item) =>
            getProductName(item).toLowerCase().includes(query)
          )
        );
      });
    }

    return result.sort((a, b) => {
      const dateA = new Date(getOrderDate(a) || 0).getTime();
      const dateB = new Date(getOrderDate(b) || 0).getTime();
      return dateB - dateA;
    });
  }, [customerOrders, activeFilter, search]);

  const handleRefresh = () => {
    setLoading(true);
    loadOrders();
    setTimeout(() => setLoading(false), 400);
  };

  const handleCancelOrder = (order) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${getOrderId(order)}?`
    );

    if (!confirmed) return;

    const orderId = getOrderId(order);

    const updatedOrders = allOrders.map((item) => {
      if (String(getOrderId(item)) !== String(orderId)) return item;

      return {
        ...item,
        status: "Cancelled",
        orderStatus: item.orderStatus ? "Cancelled" : item.orderStatus,
        cancelReason: "Cancelled by customer",
        cancelledAt: new Date().toISOString(),
      };
    });

    localStorage.setItem(ORDERS_KEY, JSON.stringify(updatedOrders));
    setAllOrders(updatedOrders);

    if (selectedOrder && String(getOrderId(selectedOrder)) === String(orderId)) {
      setSelectedOrder({
        ...selectedOrder,
        status: "Cancelled",
        orderStatus: selectedOrder.orderStatus
          ? "Cancelled"
          : selectedOrder.orderStatus,
        cancelReason: "Cancelled by customer",
      });
    }
  };

  const filterOptions = [
    "All",
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  return (
    <div className="space-y-5">

      {/* PAGE INTRO */}
      {/* <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-800">
            My Orders
          </h1>
          <p className="mt-1 text-xs text-gray-400">
            View, track and manage all your PackMate orders.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-orange-200 hover:text-[#F0783C] sm:self-auto"
            >
            <RefreshCw
                size={14}
                className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
            </button>
        </div> */}

        {/* ORDER SUMMARY */}
        {/* <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {[
            {
                label: "All Orders",
                count: counts.All,
                icon: Package,
                color: "text-orange-600",
                bg: "bg-orange-50",
          },
          {
            label: "Pending",
            count: counts.Pending,
            icon: Clock,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Processing",
            count: counts.Processing,
            icon: RefreshCw,
            color: "text-purple-600",
            bg: "bg-purple-50",
          },
          {
            label: "Shipped",
            count: counts.Shipped,
            icon: Truck,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Delivered",
            count: counts.Delivered,
            icon: PackageCheck,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-gray-500">
                    {item.label}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-gray-800">
                    {item.count}
                  </h3>
                </div>

                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}
                >
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div> */}

      {/* SEARCH AND FILTERS */}
      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="relative mb-4 max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by order ID or product name..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-[#fafbfc] pl-10 pr-4 text-xs outline-none transition focus:border-[#F0783C] focus:bg-white"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {filterOptions.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 rounded-lg border px-3 py-2 text-[11px] font-bold transition ${
                activeFilter === filter
                  ? "border-[#F0783C] bg-[#F0783C] text-white"
                  : "border-gray-200 bg-white text-gray-500 hover:border-orange-200 hover:text-[#F0783C]"
              }`}
            >
              {filter}
              <span
                className={`ml-1.5 ${
                  activeFilter === filter ? "text-white/80" : "text-gray-400"
                }`}
              >
                {counts[filter]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* ORDERS LIST */}
      <div className="space-y-4">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order, index) => (
            <OrderCard
              key={`${getOrderId(order)}-${index}`}
              order={order}
              onTrack={setSelectedOrder}
              onCancel={handleCancelOrder}
            />
          ))
        ) : (
          <div className="rounded-xl border border-gray-100 bg-white px-5 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
              {search ? <Search size={28} /> : <ShoppingBag size={29} />}
            </div>

            <h3 className="mt-4 text-sm font-bold text-gray-800">
              {search
                ? "No Matching Orders Found"
                : activeFilter === "All"
                  ? "You Haven't Placed Any Orders Yet"
                  : `No ${activeFilter} Orders`}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-gray-400">
              {search
                ? "Try searching with another order ID or product name."
                : "Your orders will appear here after you place an order on PackMate."}
            </p>

            {activeFilter === "All" && !search && (
              <button
                type="button"
                onClick={() => (window.location.href = "/")}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#EA580C]"
              >
                <ShoppingBag size={15} />
                Start Shopping
              </button>
            )}
          </div>
        )}
      </div>

      {/* TRACKING MODAL */}
      {selectedOrder && (
        <OrderTrackingModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}

      {/* INFO NOTE */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-blue-600" />

        <div>
          <p className="text-xs font-bold text-blue-800">
            Order status updates
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-blue-700">
            Order status is read from the shared store order data. Changes made
            by Admin will appear here when the shared order record is updated.
            Live courier location requires a shipping provider integration.
          </p>
        </div>
      </div>
    </div>
  );
}
