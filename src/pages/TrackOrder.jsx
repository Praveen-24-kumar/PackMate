
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Search,
  Truck,
  CheckCircle2,
  Clock3,
  AlertCircle,
  ArrowRight,
  ShoppingBag,
  MapPin,
  CalendarDays,
  ShieldCheck,
} from "lucide-react";

const getOrders = () => {
  try {
    const orders = JSON.parse(
      localStorage.getItem("packmate_orders") || "[]"
    );
    const lastOrder = JSON.parse(
      localStorage.getItem("last_order") || "null"
    );

    const list = Array.isArray(orders) ? [...orders] : [];

    if (
      lastOrder &&
      !list.some(
        (order) =>
          String(order.id || order.orderId) ===
          String(lastOrder.id || lastOrder.orderId)
      )
    ) {
      list.unshift(lastOrder);
    }

    return list;
  } catch {
    return [];
  }
};

const getStatus = (order) => {
  const status = String(
    order?.orderStatus || order?.status || "Pending"
  ).toLowerCase();

  if (status.includes("cancel")) return "Cancelled";
  if (status.includes("deliver")) return "Delivered";
  if (status.includes("out for")) return "Out for Delivery";
  if (status.includes("ship")) return "Shipped";
  if (status.includes("pack")) return "Packed";
  if (status.includes("process")) return "Processing";
  if (status.includes("confirm")) return "Confirmed";

  return "Pending";
};

const statusSteps = [
  {
    label: "Order Confirmed",
    description: "Your order has been received.",
    icon: CheckCircle2,
  },
  {
    label: "Processing",
    description: "Your order is being prepared.",
    icon: Package,
  },
  {
    label: "Packed",
    description: "Your items have been packed.",
    icon: ShoppingBag,
  },
  {
    label: "Shipped",
    description: "Your order has been dispatched.",
    icon: Truck,
  },
  {
    label: "Delivered",
    description: "Your order has been delivered.",
    icon: MapPin,
  },
];

const getProgress = (status) => {
  if (status === "Cancelled") return -1;

  if (status === "Pending") return 0;
  if (status === "Confirmed") return 0;
  if (status === "Processing") return 1;
  if (status === "Packed") return 2;
  if (status === "Shipped") return 3;
  if (status === "Out for Delivery") return 3;
  if (status === "Delivered") return 4;

  return 0;
};

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function TrackOrder() {
  const [id, setId] = useState("");
  const [found, setFound] = useState(null);
  const [searched, setSearched] = useState(false);

  const handleTrack = (e) => {
    e.preventDefault();

    const orderId = id.trim().toLowerCase();

    if (!orderId) return;

    const orders = getOrders();

    const order = orders.find((item) => {
      const currentId = String(
        item.id || item.orderId || ""
      ).trim().toLowerCase();

      return currentId === orderId;
    });

    setFound(order || null);
    setSearched(true);
  };

  const status = found ? getStatus(found) : "";
  const progress = found ? getProgress(status) : 0;

  const items = Array.isArray(found?.items) ? found.items : [];

  const customer = found?.customerDetails || {};

  const deliveryAddress =
    found?.shippingAddress ||
    found?.address ||
    customer?.address ||
    "";

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-7 sm:px-5">
      <div className="mx-auto max-w-5xl">

        {/* Breadcrumb */}
        <div className="mb-5 flex items-center gap-2 text-xs text-gray-500">
          <Link to="/" className="hover:text-[#f0783c]">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-gray-800">
            Track Order
          </span>
        </div>

        {/* Heading */}
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-[#f0783c]">
            <Truck size={28} />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Track Your Order
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Get the latest available status of your PackMate shipment.
          </p>
        </div>

        {/* Search Box */}
        <div className="mx-auto mb-6 max-w-2xl rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <form onSubmit={handleTrack}>
            <label className="mb-2 block text-sm font-semibold text-gray-800">
              Enter Your Order ID
            </label>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Package
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  required
                  value={id}
                  onChange={(e) => {
                    setId(e.target.value);
                    setSearched(false);
                    setFound(null);
                  }}
                  placeholder="Example: PM10458231"
                  className="h-12 w-full rounded-md border border-gray-300 pl-10 pr-3 text-sm outline-none transition focus:border-[#f0783c] focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-[#f0783c] px-7 text-sm font-bold text-white transition hover:bg-[#e5682e]"
              >
                <Search size={17} />
                Track Order
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-400">
              You can find your Order ID in your order confirmation.
            </p>
          </form>
        </div>

        {/* Not Found */}
        {searched && !found && (
          <div className="mx-auto max-w-2xl rounded-lg border border-red-200 bg-white p-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={25} />
            </div>

            <h3 className="font-bold text-gray-900">
              Order Not Found
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              We couldn't find an order with ID{" "}
              <strong className="text-gray-800">{id}</strong>.
              Please check the ID and try again.
            </p>
          </div>
        )}

        {/* Found Order */}
        {found && (
          <div className="space-y-5">

            {/* Order Summary */}
            <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-gray-500">
                    Order ID
                  </p>

                  <h2 className="mt-1 text-lg font-bold text-gray-900">
                    {found.id || found.orderId}
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Placed on {formatDate(found.createdAt || found.date)}
                  </p>
                </div>

                <span
                  className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-xs font-bold ${
                    status === "Delivered"
                      ? "bg-green-50 text-green-700"
                      : status === "Cancelled"
                      ? "bg-red-50 text-red-600"
                      : "bg-orange-50 text-[#e5682e]"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {status}
                </span>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
                <div>
                  <p className="text-xs text-gray-500">Order Amount</p>
                  <p className="mt-1 font-bold text-gray-900">
                    {formatPrice(found.total)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Payment</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {found.paymentMethod || found.payment || "Not available"}
                  </p>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <p className="text-xs text-gray-500">Items</p>
                  <p className="mt-1 font-semibold text-gray-800">
                    {items.length} Product(s)
                  </p>
                </div>
              </div>
            </div>

            {/* Cancelled */}
            {status === "Cancelled" ? (
              <div className="rounded-lg border border-red-200 bg-white p-6 text-center">
                <AlertCircle
                  size={35}
                  className="mx-auto mb-3 text-red-500"
                />
                <h3 className="font-bold text-gray-900">
                  This Order Was Cancelled
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  This order is no longer being processed for delivery.
                </p>
              </div>
            ) : (
              /* Tracking Timeline */
              <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-7 flex items-center gap-2">
                  <Truck size={20} className="text-[#f0783c]" />
                  <h3 className="font-bold text-gray-900">
                    Shipment Progress
                  </h3>
                </div>

                <div className="relative">
                  {statusSteps.map((step, index) => {
                    const Icon = step.icon;
                    const completed = index <= progress;
                    const active = index === progress;

                    return (
                      <div
                        key={step.label}
                        className="relative flex gap-4 pb-7 last:pb-0"
                      >
                        {index !== statusSteps.length - 1 && (
                          <div
                            className={`absolute left-[17px] top-9 h-full w-[2px] ${
                              index < progress
                                ? "bg-green-500"
                                : "bg-gray-200"
                            }`}
                          />
                        )}

                        <div
                          className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                            completed
                              ? "bg-green-100 text-green-600"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="flex-1 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4
                              className={`text-sm font-bold ${
                                completed
                                  ? "text-gray-900"
                                  : "text-gray-400"
                              }`}
                            >
                              {step.label}
                            </h4>

                            {active && status !== "Delivered" && (
                              <span className="rounded-full bg-orange-50 px-2 py-1 text-[10px] font-bold text-[#e5682e]">
                                Current Status
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-xs text-gray-500">
                            {step.description}
                          </p>
                        </div>

                        {completed && (
                          <CheckCircle2
                            size={17}
                            className="mt-1 text-green-500"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 rounded-md bg-orange-50 p-3 text-xs leading-5 text-gray-600">
                  <Clock3
                    size={15}
                    className="mr-2 inline text-[#f0783c]"
                  />
                  Tracking progress is based on the order status currently
                  saved in PackMate.
                </div>
              </div>
            )}

            {/* Delivery Address */}
            {deliveryAddress && (
              <div className="rounded-lg border border-gray-200 bg-white p-5">
                <div className="mb-3 flex items-center gap-2">
                  <MapPin size={19} className="text-[#f0783c]" />
                  <h3 className="font-bold text-gray-900">
                    Delivery Address
                  </h3>
                </div>

                <p className="text-sm text-gray-600">
                  {typeof deliveryAddress === "string"
                    ? deliveryAddress
                    : [
                        deliveryAddress.address,
                        deliveryAddress.city,
                        deliveryAddress.state,
                        deliveryAddress.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                </p>
              </div>
            )}

            {/* Products */}
            {items.length > 0 && (
              <div className="rounded-lg border border-gray-200 bg-white p-5">
                <h3 className="mb-4 font-bold text-gray-900">
                  Order Items
                </h3>

                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div
                      key={item.id || item.productId || index}
                      className="flex items-center gap-3"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name || item.title || "Product"}
                          className="h-14 w-14 rounded-md border border-gray-200 object-contain"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-md bg-gray-100 text-gray-400">
                          <Package size={24} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-800">
                          {item.name || item.title || "Product"}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          Qty: {item.quantity || 1}
                        </p>
                      </div>

                      <p className="text-sm font-bold text-gray-900">
                        {formatPrice(
                          item.total ??
                            Number(item.price || 0) *
                              Number(item.quantity || 1)
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Tracking Link */}
            <div className="flex flex-col justify-between gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-green-600">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900">
                    Need more details?
                  </h3>
                  <p className="text-xs text-gray-500">
                    View your complete order information.
                  </p>
                </div>
              </div>

              <Link
                to={`/orders/${found.id || found.orderId}`}
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#f0783c] px-5 py-3 text-xs font-bold text-white hover:bg-[#e5682e]"
              >
                View Order Details
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}

        {/* Footer Help */}
        <div className="mt-7 text-center">
          <p className="text-xs text-gray-500">
            Need help with your order?
            <Link
              to="/account/support"
              className="ml-1 font-semibold text-[#f0783c] hover:underline"
            >
              Contact Support
            </Link>
          </p>

          <Link
            to="/shop"
            className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-[#f0783c]"
          >
            <CalendarDays size={14} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
