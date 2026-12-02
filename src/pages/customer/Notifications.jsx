
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
  CreditCard,
  Clock,
  Search,
  Check,
  CheckCheck,
  Trash2,
  ArrowRight,
  RefreshCw,
  Inbox,
  Filter,
  ShoppingBag,
  AlertCircle,
} from "lucide-react";

const NOTIFICATION_KEY = "packmate_notifications";
const ORDER_KEY = "packmate_orders";

const readJSON = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getCustomer = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("packmate_user")) ||
      JSON.parse(localStorage.getItem("user")) ||
      {}
    );
  } catch {
    return {};
  }
};

const getOrderId = (order) =>
  String(
    order?.orderId ||
      order?.OrderId ||
      order?.id ||
      order?.orderNumber ||
      "N/A"
  );

const getOrderStatus = (order) =>
  String(
    order?.orderStatus ||
      order?.status ||
      order?.Status ||
      "Pending"
  ).toLowerCase();

const getPaymentStatus = (order) =>
  String(
    order?.paymentStatus ||
      order?.PaymentStatus ||
      "Pending"
  ).toLowerCase();

const getCustomerEmail = (order) =>
  String(order?.email || order?.customerEmail || "").toLowerCase();

const getCustomerId = (user) =>
  String(user?.customerId || user?.id || user?.userId || "");

const getCustomerName = (user) =>
  String(
    user?.name ||
      user?.fullName ||
      user?.firstName ||
      user?.username ||
      user?.employeeName ||
      ""
  ).toLowerCase();

const getStatusDetails = (status) => {
  const value = status.toLowerCase();

  if (value.includes("deliver")) {
    return {
      title: "Order Delivered",
      message: "Great news! Your order has been delivered successfully.",
      type: "success",
      icon: CheckCircle2,
    };
  }

  if (value.includes("out for delivery")) {
    return {
      title: "Out for Delivery",
      message: "Your order is out for delivery and will arrive soon.",
      type: "shipping",
      icon: Truck,
    };
  }

  if (
    value.includes("ship") ||
    value.includes("transit") ||
    value.includes("dispatch")
  ) {
    return {
      title: "Order Shipped",
      message: "Your order has been shipped and is on its way.",
      type: "shipping",
      icon: Truck,
    };
  }

  if (value.includes("process")) {
    return {
      title: "Order Processing",
      message: "Your order is being prepared for dispatch.",
      type: "order",
      icon: Package,
    };
  }

  if (value.includes("cancel")) {
    return {
      title: "Order Cancelled",
      message: "Your order has been cancelled.",
      type: "cancelled",
      icon: XCircle,
    };
  }

  if (value.includes("confirm")) {
    return {
      title: "Order Confirmed",
      message: "Your order has been confirmed successfully.",
      type: "success",
      icon: CheckCircle2,
    };
  }

  return {
    title: "Order Placed",
    message: "Your order has been received successfully.",
    type: "order",
    icon: ShoppingBag,
  };
};

const getPaymentDetails = (status) => {
  const value = status.toLowerCase();

  if (value.includes("paid") || value.includes("success")) {
    return {
      title: "Payment Successful",
      message: "Your payment has been received successfully.",
      type: "payment",
    };
  }

  if (value.includes("refund")) {
    return {
      title: "Refund Update",
      message: "There is an update regarding your order refund.",
      type: "payment",
    };
  }

  return null;
};

const formatDate = (date) => {
  if (!date) return "Recently";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recently";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const timeAgo = (date) => {
  if (!date) return "Recently";

  const time = new Date(date).getTime();
  if (Number.isNaN(time)) return "Recently";

  const diff = Math.max(0, Date.now() - time);
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day ago`;

  return formatDate(date);
};

const getNotificationIcon = (type) => {
  switch (type) {
    case "shipping":
      return Truck;
    case "success":
      return CheckCircle2;
    case "payment":
      return CreditCard;
    case "cancelled":
      return XCircle;
    default:
      return Package;
  }
};

const getIconStyle = (type) => {
  switch (type) {
    case "shipping":
      return "bg-blue-50 text-blue-600";
    case "success":
      return "bg-emerald-50 text-emerald-600";
    case "payment":
      return "bg-violet-50 text-violet-600";
    case "cancelled":
      return "bg-red-50 text-red-600";
    default:
      return "bg-orange-50 text-orange-600";
  }
};

const Notifications = () => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [message, setMessage] = useState("");

  const user = getCustomer();

  const customerEmail = String(user?.email || "").toLowerCase();
  const customerId = getCustomerId(user);
  const customerName = getCustomerName(user);

  const isMyOrder = (order) => {
    const orderEmail = getCustomerEmail(order);
    const orderCustomerId = String(
      order?.customerId || order?.CustomerId || ""
    );
    const orderName = String(
      order?.customer ||
        order?.customerName ||
        order?.name ||
        ""
    ).toLowerCase();

    if (customerEmail && orderEmail) {
      return customerEmail === orderEmail;
    }

    if (customerId && orderCustomerId) {
      return customerId === orderCustomerId;
    }

    if (customerName && orderName) {
      return customerName === orderName;
    }

    return false;
  };

  const generateOrderNotifications = () => {
    const orders = readJSON(ORDER_KEY, []);
    const existing = readJSON(NOTIFICATION_KEY, []);

    const myOrders = Array.isArray(orders)
      ? orders.filter(isMyOrder)
      : [];

    const generated = [...existing];

    myOrders.forEach((order) => {
      const orderId = getOrderId(order);
      const status = getOrderStatus(order);
      const paymentStatus = getPaymentStatus(order);

      const statusDetails = getStatusDetails(status);
      const paymentDetails = getPaymentDetails(paymentStatus);

      const orderDate =
        order?.updatedAt ||
        order?.orderDate ||
        order?.createdAt ||
        order?.date ||
        new Date().toISOString();

      const statusSignature = `order-${orderId}-${status}`;
      const alreadyHasStatus = generated.some(
        (item) => item.signature === statusSignature
      );

      if (!alreadyHasStatus) {
        generated.unshift({
          id: `NOT-${statusSignature}`,
          signature: statusSignature,
          customerEmail,
          customerId,
          orderId,
          title: statusDetails.title,
          message: `${statusDetails.message} Order ID: ${orderId}`,
          type: statusDetails.type,
          createdAt: orderDate,
          read: false,
        });
      }

      if (paymentDetails) {
        const paymentSignature = `payment-${orderId}-${paymentStatus}`;
        const alreadyHasPayment = generated.some(
          (item) => item.signature === paymentSignature
        );

        if (!alreadyHasPayment) {
          generated.unshift({
            id: `NOT-${paymentSignature}`,
            signature: paymentSignature,
            customerEmail,
            customerId,
            orderId,
            title: paymentDetails.title,
            message: `${paymentDetails.message} Order ID: ${orderId}`,
            type: paymentDetails.type,
            createdAt: orderDate,
            read: false,
          });
        }
      }
    });

    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(generated));
    return generated;
  };

  const loadNotifications = () => {
    setLoading(true);

    try {
      const generated = generateOrderNotifications();

      const myNotifications = generated.filter((item) => {
        if (item.customerEmail && customerEmail) {
          return (
            item.customerEmail.toLowerCase() === customerEmail
          );
        }

        if (item.customerId && customerId) {
          return String(item.customerId) === customerId;
        }

        return false;
      });

      myNotifications.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );

      setNotifications(myNotifications);
    } catch (error) {
      console.error("Notification loading error:", error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();

    const handleStorage = () => loadNotifications();
    const handleFocus = () => loadNotifications();
    const handleCustomUpdate = () => loadNotifications();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);
    window.addEventListener(
      "packmate-orders-updated",
      handleCustomUpdate
    );

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener(
        "packmate-orders-updated",
        handleCustomUpdate
      );
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const filteredNotifications = useMemo(() => {
    return notifications.filter((item) => {
      const matchesSearch =
        item.title?.toLowerCase().includes(search.toLowerCase()) ||
        item.message?.toLowerCase().includes(search.toLowerCase()) ||
        String(item.orderId || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      let matchesFilter = true;

      if (activeFilter === "Unread") {
        matchesFilter = !item.read;
      } else if (activeFilter === "Orders") {
        matchesFilter = ["order", "shipping", "success", "cancelled"].includes(
          item.type
        );
      } else if (activeFilter === "Payments") {
        matchesFilter = item.type === "payment";
      }

      return matchesSearch && matchesFilter;
    });
  }, [notifications, search, activeFilter]);

  const updateNotifications = (updated) => {
    setNotifications(updated);

    const all = readJSON(NOTIFICATION_KEY, []);
    const updatedMap = new Map(
      updated.map((item) => [String(item.id), item])
    );

    const finalList = all.map((item) =>
      updatedMap.has(String(item.id))
        ? updatedMap.get(String(item.id))
        : item
    );

    localStorage.setItem(
      NOTIFICATION_KEY,
      JSON.stringify(finalList)
    );
  };

  const markAsRead = (id) => {
    const updated = notifications.map((item) =>
      String(item.id) === String(id)
        ? { ...item, read: true }
        : item
    );

    updateNotifications(updated);
  };

  const markAllAsRead = () => {
    const updated = notifications.map((item) => ({
      ...item,
      read: true,
    }));

    updateNotifications(updated);
    setMessage("All notifications marked as read.");
    setTimeout(() => setMessage(""), 2500);
  };

  const deleteNotification = (id) => {
    const all = readJSON(NOTIFICATION_KEY, []);
    const updatedAll = all.filter(
      (item) => String(item.id) !== String(id)
    );

    localStorage.setItem(
      NOTIFICATION_KEY,
      JSON.stringify(updatedAll)
    );

    setNotifications((prev) =>
      prev.filter((item) => String(item.id) !== String(id))
    );

    setShowDeleteModal(false);
    setSelectedNotification(null);
  };

  const handleNotificationClick = (item) => {
    if (!item.read) markAsRead(item.id);

    if (item.orderId && item.orderId !== "N/A") {
      navigate(
        `/account/orders/${encodeURIComponent(item.orderId)}`
      );
    } else {
      navigate("/account/orders");
    }
  };

  const filters = ["All", "Unread", "Orders", "Payments"];

  return (
    <div className="min-h-screen bg-[#f7f8fc] ">
      <div className="mx-auto max-w-[1250px]">
        {/* HEADER */}
        {/* <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-[22px] font-bold text-gray-800">
                Notifications
              </h1>

              {unreadCount > 0 && (
                <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[11px] font-bold text-[#ea580c]">
                  {unreadCount} New
                </span>
              )}
            </div>

            <p className="mt-1 text-[13px] text-gray-500">
              Stay updated with your orders and payments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={loadNotifications}
              className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={14} />
              Refresh
            </button>

            <button
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="flex h-9 items-center gap-2 rounded-lg bg-[#f0783c] px-3 text-[12px] font-semibold text-white hover:bg-[#e5682d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={15} />
              Mark All Read
            </button>
          </div>
        </div> */}

        {message && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[12px] font-medium text-emerald-700">
            {message}
          </div>
        )}

        {/* FILTERS */}
        <div className="mb-4 rounded-xl border border-gray-200 bg-white p-3">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-lg px-4 py-2 text-[12px] font-semibold transition ${
                    activeFilter === filter
                      ? "bg-[#fff0e9] text-[#ea580c]"
                      : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                  }`}
                >
                  {filter}
                  {filter === "Unread" && unreadCount > 0 && (
                    <span className="ml-2 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] text-white">
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:max-w-[280px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notifications..."
                className="h-9 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-[12px] outline-none focus:border-orange-400"
              />
            </div>
          </div>
        </div>

        {/* NOTIFICATION LIST */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <div>
              <h2 className="text-[14px] font-bold text-gray-800">
                Recent Notifications
              </h2>
              <p className="mt-0.5 text-[11px] text-gray-400">
                {filteredNotifications.length} notifications found
              </p>
            </div>

            <Bell size={18} className="text-[#f0783c]" />
          </div>

          {loading ? (
            <div className="py-16 text-center text-[13px] text-gray-500">
              Loading notifications...
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
                <Inbox size={28} className="text-[#f0783c]" />
              </div>

              <h3 className="text-[15px] font-bold text-gray-700">
                No Notifications Found
              </h3>

              <p className="mt-1 max-w-sm text-[12px] text-gray-400">
                {search
                  ? "Try another search keyword."
                  : "You don't have any notifications right now. Your order updates will appear here."}
              </p>

              <button
                onClick={() => navigate("/account/orders")}
                className="mt-4 flex items-center gap-2 rounded-lg bg-[#f0783c] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e5682d]"
              >
                View My Orders
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div>
              {filteredNotifications.map((item) => {
                const Icon = getNotificationIcon(item.type);

                return (
                  <div
                    key={item.id}
                    className={`group flex gap-3 border-b border-gray-100 px-4 py-4 transition hover:bg-gray-50 sm:px-5 ${
                      !item.read ? "bg-orange-50/30" : "bg-white"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getIconStyle(
                        item.type
                      )}`}
                    >
                      <Icon size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-[13px] ${
                            item.read
                              ? "font-semibold text-gray-700"
                              : "font-bold text-gray-900"
                          }`}
                        >
                          {item.title}
                        </h3>

                        {!item.read && (
                          <span className="h-2 w-2 rounded-full bg-[#f0783c]" />
                        )}
                      </div>

                      <p className="mt-1 text-[12px] leading-5 text-gray-500">
                        {item.message}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock size={11} />
                          {timeAgo(item.createdAt)}
                        </span>

                        <span>{formatDate(item.createdAt)}</span>

                        {item.orderId && item.orderId !== "N/A" && (
                          <span className="font-semibold text-gray-500">
                            Order: {item.orderId}
                          </span>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <button
                          onClick={() =>
                            handleNotificationClick(item)
                          }
                          className="flex items-center gap-1 text-[11px] font-bold text-[#ea580c] hover:underline"
                        >
                          View Details
                          <ArrowRight size={12} />
                        </button>

                        {!item.read && (
                          <button
                            onClick={() => markAsRead(item.id)}
                            className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-emerald-600"
                          >
                            <Check size={12} />
                            Mark as Read
                          </button>
                        )}

                        <button
                          onClick={() => {
                            setSelectedNotification(item);
                            setShowDeleteModal(true);
                          }}
                          className="flex items-center gap-1 text-[11px] font-semibold text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={12} />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="mt-3 text-[11px] text-gray-400">
          Notifications are currently stored in this browser.
        </p>
      </div>

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-[380px] rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-red-50">
              <AlertCircle size={22} className="text-red-500" />
            </div>

            <h3 className="text-[16px] font-bold text-gray-800">
              Delete Notification?
            </h3>

            <p className="mt-2 text-[12px] leading-5 text-gray-500">
              Are you sure you want to delete this notification?
              This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setSelectedNotification(null);
                }}
                className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={() =>
                  selectedNotification &&
                  deleteNotification(selectedNotification.id)
                }
                className="rounded-lg bg-red-500 px-4 py-2 text-[12px] font-semibold text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;
