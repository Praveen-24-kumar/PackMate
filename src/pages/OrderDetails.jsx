
import React, { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  Truck,
  Home,
  MapPin,
  CreditCard,
  CalendarDays,
  ChevronRight,
  ShoppingBag,
  Clock3,
  ArrowLeft,
  ShieldCheck,
  Box,
  Check,
} from "lucide-react";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const getStoredOrder = (id) => {
  try {
    const orders = JSON.parse(localStorage.getItem("packmate_orders") || "[]");
    const lastOrder = JSON.parse(localStorage.getItem("last_order") || "null");

    const foundOrder = orders.find(
      (order) => String(order.id || order.orderId) === String(id)
    );

    if (foundOrder) return foundOrder;

    if (
      lastOrder &&
      String(lastOrder.id || lastOrder.orderId) === String(id)
    ) {
      return lastOrder;
    }

    return null;
  } catch {
    return null;
  }
};

const getOrderStatus = (status) => {
  const value = String(status || "Pending").toLowerCase();

  if (value.includes("deliver")) return "Delivered";
  if (value.includes("out for")) return "Out for Delivery";
  if (value.includes("ship")) return "Shipped";
  if (value.includes("pack")) return "Packed";
  if (value.includes("process")) return "Processing";
  if (value.includes("confirm")) return "Confirmed";
  if (value.includes("cancel")) return "Cancelled";

  return "Pending";
};

const trackingSteps = [
  {
    title: "Order Confirmed",
    description: "Your order has been successfully placed.",
    icon: CheckCircle2,
  },
  {
    title: "Processing",
    description: "Your order is being prepared.",
    icon: Package,
  },
  {
    title: "Packed",
    description: "Your products have been packed.",
    icon: Box,
  },
  {
    title: "Shipped",
    description: "Your order has left our warehouse.",
    icon: Truck,
  },
  {
    title: "Out for Delivery",
    description: "Your order is on its way to you.",
    icon: MapPin,
  },
  {
    title: "Delivered",
    description: "Your package has been delivered.",
    icon: Home,
  },
];

export default function OrderDetails() {
  const { id } = useParams();

  const order = useMemo(() => getStoredOrder(id), [id]);

  if (!order) {
    return (
      <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center p-5">
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center max-w-md w-full">
          <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package size={30} className="text-[#f0783c]" />
          </div>

          <h2 className="text-xl font-bold text-gray-900">
            Order Not Found
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            We couldn't find this order. Please check your order ID.
          </p>

          <Link
            to="/orders"
            className="inline-flex items-center gap-2 mt-6 px-5 py-3 bg-[#f0783c] text-white rounded-lg text-sm font-bold hover:bg-[#e5682e] transition"
          >
            <ArrowLeft size={16} />
            Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const status = getOrderStatus(order.orderStatus || order.status);

  const isCancelled = status === "Cancelled";

  const currentStep = isCancelled
    ? -1
    : status === "Pending"
      ? -1
      : trackingSteps.findIndex((step) => {
          const stepName = step.title.toLowerCase();
          const orderStatus = status.toLowerCase();

          if (orderStatus === "confirmed") return stepName === "order confirmed";
          if (orderStatus === "processing") return stepName === "processing";
          if (orderStatus === "packed") return stepName === "packed";
          if (orderStatus === "shipped") return stepName === "shipped";
          if (orderStatus === "out for delivery")
            return stepName === "out for delivery";
          if (orderStatus === "delivered") return stepName === "delivered";

          return false;
        });

  const items = order.items || [];

  const customer = order.customerDetails || order.customer || {};

  const address =
    order.shippingAddress ||
    customer.address ||
    order.address ||
    "Shipping address not available";

  const customerName =
    order.customerName ||
    customer.name ||
    order.customer ||
    "Customer";

  const city = order.city || customer.city || "";
  const state = order.state || customer.state || "";
  const pincode = order.pincode || customer.pincode || "";

  const paymentMethod =
    order.paymentMethod || order.payment || "Not specified";

  const paymentStatus =
    order.paymentStatus ||
    (String(paymentMethod).toLowerCase().includes("online")
      ? "Pending"
      : "Cash on Delivery");

  const subtotal =
    order.subtotal ??
    items.reduce(
      (sum, item) =>
        sum + Number(item.price || 0) * Number(item.quantity || 0),
      0
    );

  const gst = Number(order.gst || 0);
  const shipping = Number(order.shipping || 0);

  const total =
    order.total ??
    order.totalAmount ??
    Number(subtotal) + gst + shipping;

  const orderDate =
    order.date ||
    (order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN")
      : "Not available");

  const getItemTotal = (item) =>
    Number(
      item.total ??
        Number(item.price || 0) * Number(item.quantity || 0)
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
          <Link to="/orders" className="hover:text-[#f0783c]">
            My Orders
          </Link>
          <ChevronRight size={13} />
          <span className="text-gray-800 font-semibold">
            Order Details
          </span>
        </div>

        {/* Order Header */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 mb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                Order Details
              </p>

              <h1 className="text-xl md:text-2xl font-extrabold text-gray-900 mt-1 break-all">
                #{order.orderId || order.id || id}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} />
                  Ordered on {orderDate}
                </span>

                <span className="hidden sm:block w-1 h-1 rounded-full bg-gray-300" />

                <span>
                  {items.length} {items.length === 1 ? "Item" : "Items"}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  isCancelled
                    ? "bg-red-50 text-red-600"
                    : status === "Delivered"
                      ? "bg-green-50 text-green-700"
                      : "bg-orange-50 text-[#e76b32]"
                }`}
              >
                {status}
              </div>

              <div className="text-right">
                <p className="text-[11px] text-gray-500">Order Total</p>
                <p className="text-lg font-extrabold text-gray-900">
                  {formatPrice(total)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tracking */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 mb-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base md:text-lg font-bold text-gray-900">
                Order Tracking
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                Track your order status
              </p>
            </div>

            <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
              <Truck size={21} className="text-[#f0783c]" />
            </div>
          </div>

          {isCancelled ? (
            <div className="p-4 rounded-lg bg-red-50 border border-red-100">
              <p className="text-sm font-bold text-red-700">
                This order has been cancelled.
              </p>
              <p className="text-xs text-red-600 mt-1">
                Please contact support if you need assistance.
              </p>
            </div>
          ) : (
            <>
              <div className="hidden md:flex items-start relative">
                {trackingSteps.map((step, index) => {
                  const Icon = step.icon;
                  const completed = index <= currentStep;
                  const active = index === currentStep;

                  return (
                    <div
                      key={step.title}
                      className="flex-1 relative flex flex-col items-center text-center"
                    >
                      {index !== trackingSteps.length - 1 && (
                        <div
                          className={`absolute h-[3px] top-5 left-1/2 w-full ${
                            index < currentStep
                              ? "bg-green-500"
                              : "bg-gray-200"
                          }`}
                        />
                      )}

                      <div
                        className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                          completed
                            ? "bg-green-500 border-green-500 text-white"
                            : "bg-white border-gray-200 text-gray-400"
                        }`}
                      >
                        {completed ? (
                          <Check size={18} />
                        ) : (
                          <Icon size={18} />
                        )}
                      </div>

                      <p
                        className={`text-[11px] font-bold mt-3 ${
                          active || completed
                            ? "text-green-700"
                            : "text-gray-400"
                        }`}
                      >
                        {step.title}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Mobile Tracking */}
              <div className="md:hidden space-y-4">
                {trackingSteps.map((step, index) => {
                  const Icon = step.icon;
                  const completed = index <= currentStep;
                  const active = index === currentStep;

                  return (
                    <div className="flex gap-3" key={step.title}>
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-9 h-9 shrink-0 rounded-full flex items-center justify-center ${
                            completed
                              ? "bg-green-500 text-white"
                              : "bg-gray-100 text-gray-400"
                          }`}
                        >
                          {completed ? (
                            <Check size={17} />
                          ) : (
                            <Icon size={17} />
                          )}
                        </div>

                        {index !== trackingSteps.length - 1 && (
                          <div
                            className={`w-[2px] h-8 ${
                              index < currentStep
                                ? "bg-green-500"
                                : "bg-gray-200"
                            }`}
                          />
                        )}
                      </div>

                      <div className="pt-1">
                        <p
                          className={`text-sm font-bold ${
                            active || completed
                              ? "text-gray-900"
                              : "text-gray-400"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div className="mt-6 pt-4 border-t border-gray-100 flex items-center gap-2 text-xs text-gray-500">
            <Clock3 size={15} />
            <span>
              {status === "Delivered"
                ? "Your order has been delivered."
                : isCancelled
                  ? "Tracking is unavailable for cancelled orders."
                  : "Tracking updates depend on the latest order status."}
            </span>
          </div>
        </div>

        {/* Product Items */}
        <div className="bg-white border border-gray-200 rounded-xl mb-4 overflow-hidden">
          <div className="px-4 md:px-6 py-4 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900">
              Ordered Products ({items.length})
            </h2>
          </div>

          {items.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {items.map((item, index) => (
                <div
                  key={item.id || item.productId || index}
                  className="p-4 md:px-6 flex gap-4 items-center"
                >
                  <div className="w-20 h-20 md:w-24 md:h-24 shrink-0 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name || item.title || "Product"}
                        className="w-full h-full object-contain p-2"
                      />
                    ) : (
                      <Package size={32} className="text-gray-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm md:text-base font-bold text-gray-900">
                      {item.name || item.title || "Product"}
                    </h3>

                    <p className="text-xs text-gray-500 mt-1">
                      {item.packSize ? `Pack: ${item.packSize}` : "Packaging Product"}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Qty: {item.quantity || 1}
                    </p>

                    <p className="text-xs text-gray-500 mt-1">
                      Price: {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-sm md:text-base font-extrabold text-gray-900">
                      {formatPrice(getItemTotal(item))}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      Item Total
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="p-6 text-sm text-gray-500">
              No product information available.
            </p>
          )}
        </div>

        {/* Address and Payment */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">

          {/* Delivery Address */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
                <MapPin size={20} className="text-[#f0783c]" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Delivery Address
                </h2>
                <p className="text-[11px] text-gray-500">
                  Shipping information
                </p>
              </div>
            </div>

            <h3 className="text-sm font-bold text-gray-900">
              {customerName}
            </h3>

            <p className="text-xs text-gray-500 leading-6 mt-2">
              {address}
              <br />
              {[city, state, pincode].filter(Boolean).join(", ")}
            </p>

            {(order.phone || customer.phone) && (
              <p className="text-xs text-gray-600 mt-3">
                Phone: {order.phone || customer.phone}
              </p>
            )}
          </div>

          {/* Payment Details */}
          <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <CreditCard size={20} className="text-blue-600" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Payment Information
                </h2>
                <p className="text-[11px] text-gray-500">
                  Payment method and status
                </p>
              </div>
            </div>

            <div className="flex justify-between gap-3 py-2">
              <span className="text-xs text-gray-500">Payment Method</span>
              <span className="text-xs font-bold text-gray-800 text-right">
                {paymentMethod}
              </span>
            </div>

            <div className="flex justify-between gap-3 py-2 border-t border-gray-100">
              <span className="text-xs text-gray-500">Payment Status</span>
              <span className="text-xs font-bold text-gray-800 text-right">
                {paymentStatus}
              </span>
            </div>

            <div className="flex justify-between gap-3 py-2 border-t border-gray-100">
              <span className="text-xs text-gray-500">Order Status</span>
              <span className="text-xs font-bold text-[#f0783c]">
                {status}
              </span>
            </div>

            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500">
              <ShieldCheck size={16} className="text-green-600" />
              Order information is stored securely.
            </div>
          </div>
        </div>

        {/* Price Details */}
        <div className="bg-white border border-gray-200 rounded-xl p-4 md:p-6 mb-5">
          <h2 className="text-base font-bold text-gray-900 mb-4">
            Price Details
          </h2>

          <div className="max-w-md ml-auto space-y-3">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            <div className="flex justify-between text-xs text-gray-600">
              <span>GST</span>
              <span>{formatPrice(gst)}</span>
            </div>

            <div className="flex justify-between text-xs text-gray-600">
              <span>Delivery Charges</span>
              <span>
                {shipping === 0 ? (
                  <span className="text-green-600 font-bold">Free</span>
                ) : (
                  formatPrice(shipping)
                )}
              </span>
            </div>

            <div className="border-t border-dashed border-gray-200 pt-4 flex justify-between items-center">
              <span className="text-sm font-extrabold text-gray-900">
                Total Amount
              </span>
              <span className="text-xl font-extrabold text-gray-900">
                {formatPrice(total)}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          <Link
            to="/orders"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-white border border-gray-200 text-gray-700 text-sm font-bold hover:border-[#f0783c] hover:text-[#f0783c] transition"
          >
            <ArrowLeft size={16} />
            Back to My Orders
          </Link>

          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#f0783c] text-white text-sm font-bold hover:bg-[#e5682e] transition"
          >
            <ShoppingBag size={16} />
            Continue Shopping
          </Link>
        </div>

        {/* Footer Note */}
        <div className="text-center mt-7">
          <p className="text-[11px] text-gray-400">
            Thank you for shopping with PackMate.
          </p>
        </div>
      </div>
    </div>
  );
}
