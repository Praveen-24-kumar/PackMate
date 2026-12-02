
import React, { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  MapPin,
  CreditCard,
  Truck,
  CheckCircle2,
  Clock3,
  XCircle,
  CalendarDays,
  Phone,
  Mail,
  Printer,
  ShoppingBag,
  Receipt,
  Hash,
  UserRound,
  ShieldCheck,
} from "lucide-react";

const ORDERS_KEY = "packmate_orders";

const readOrders = () => {
  try {
    const saved = localStorage.getItem(ORDERS_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readUser = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("packmate_user") || "null") ||
      JSON.parse(localStorage.getItem("user") || "null") ||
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
      order?.OrderNumber ||
      ""
  );

const getStatus = (order) =>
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
      order?.payment?.status ||
      "Pending"
  );

const getItems = (order) => {
  const items =
    order?.items ||
    order?.Items ||
    order?.products ||
    order?.orderItems ||
    order?.OrderItems ||
    [];

  return Array.isArray(items) ? items : [];
};

const getProductName = (item) =>
  item?.productName ||
  item?.ProductName ||
  item?.name ||
  item?.title ||
  item?.product?.name ||
  "Product";

const getProductImage = (item) =>
  item?.image ||
  item?.imageUrl ||
  item?.productImage ||
  item?.thumbnail ||
  item?.product?.image ||
  "";

const getQuantity = (item) =>
  Number(item?.quantity || item?.qty || item?.Quantity || 1);

const getPrice = (item) =>
  Number(
    item?.price ||
      item?.unitPrice ||
      item?.sellingPrice ||
      item?.productPrice ||
      item?.Price ||
      0
  );

const formatPrice = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return String(date);

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getCustomerName = (user) =>
  user?.name ||
  user?.fullName ||
  user?.firstName ||
  user?.username ||
  user?.employeeName ||
  "";

const getAddress = (order) => {
  const address =
    order?.shippingAddress ||
    order?.deliveryAddress ||
    order?.address ||
    order?.shipping?.address ||
    order?.customerAddress ||
    {};

  if (typeof address === "string") {
    return {
      fullAddress: address,
      name: order?.customerName || order?.customer || "",
      phone: order?.phone || order?.mobile || "",
    };
  }

  return {
    name:
      address?.name ||
      address?.fullName ||
      order?.customerName ||
      order?.customer ||
      "",
    phone:
      address?.phone ||
      address?.mobile ||
      order?.phone ||
      order?.mobile ||
      "",
    email: address?.email || order?.email || "",
    address:
      address?.address ||
      address?.street ||
      address?.addressLine1 ||
      "",
    address2:
      address?.addressLine2 ||
      address?.landmark ||
      "",
    city: address?.city || "",
    state: address?.state || "",
    pincode:
      address?.pincode ||
      address?.pinCode ||
      address?.zip ||
      "",
    country: address?.country || "India",
  };
};

const statusSteps = [
  {
    title: "Order Placed",
    description: "Your order has been successfully placed.",
    statuses: ["pending", "confirmed", "processing", "packed", "shipped", "in transit", "out for delivery", "delivered"],
    icon: ShoppingBag,
  },
  {
    title: "Order Confirmed",
    description: "Your order has been confirmed.",
    statuses: ["confirmed", "processing", "packed", "shipped", "in transit", "out for delivery", "delivered"],
    icon: CheckCircle2,
  },
  {
    title: "Processing",
    description: "Your items are being prepared.",
    statuses: ["processing", "packed", "shipped", "in transit", "out for delivery", "delivered"],
    icon: Package,
  },
  {
    title: "Shipped",
    description: "Your package has been handed over to the courier.",
    statuses: ["shipped", "in transit", "out for delivery", "delivered"],
    icon: Truck,
  },
  {
    title: "Out for Delivery",
    description: "Your package is on the way to your address.",
    statuses: ["out for delivery", "delivered"],
    icon: MapPin,
  },
  {
    title: "Delivered",
    description: "Your order has been delivered.",
    statuses: ["delivered"],
    icon: CheckCircle2,
  },
];

const getActiveStep = (status) => {
  const map = {
    pending: 0,
    confirmed: 1,
    processing: 2,
    packed: 2,
    shipped: 3,
    "in transit": 3,
    "out for delivery": 4,
    delivered: 5,
  };

  return map[status] ?? 0;
};

const DetailRow = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 border-b border-gray-100 py-3 last:border-0">
    <span className="text-xs text-gray-500">{label}</span>
    <span className="max-w-[65%] text-right text-xs font-semibold text-gray-800">
      {value || "—"}
    </span>
  </div>
);

export default function OrderDetails() {
  const navigate = useNavigate();
  const { orderId } = useParams();

  const user = useMemo(() => readUser(), []);

  const order = useMemo(() => {
    const orders = readOrders();
    const requestedId = decodeURIComponent(orderId || "");

    const matchedOrder = orders.find(
      (item) => getOrderId(item) === requestedId
    );

    if (!matchedOrder) return null;

    const userEmail = String(user?.email || user?.Email || "").toLowerCase();
    const userId = String(
      user?.customerId || user?.CustomerId || user?.id || ""
    );
    const userName = getCustomerName(user).toLowerCase();

    const orderEmail = String(
      matchedOrder?.email ||
        matchedOrder?.customerEmail ||
        matchedOrder?.Email ||
        ""
    ).toLowerCase();

    const orderCustomerId = String(
      matchedOrder?.customerId ||
        matchedOrder?.CustomerId ||
        matchedOrder?.userId ||
        ""
    );

    const orderName = String(
      matchedOrder?.customerName ||
        matchedOrder?.customer ||
        matchedOrder?.name ||
        ""
    ).toLowerCase();

    // When customer details are available, only show their own order.
    if (userEmail && orderEmail && userEmail !== orderEmail) return null;

    if (userId && orderCustomerId && userId !== orderCustomerId) {
      return null;
    }

    if (
      !userEmail &&
      !userId &&
      userName &&
      orderName &&
      userName !== orderName
    ) {
      return null;
    }

    return matchedOrder;
  }, [orderId, user]);

  if (!order) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center px-4">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
            <Package size={30} />
          </div>
          <h2 className="text-lg font-bold text-gray-900">
            Order Not Found
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            This order may not exist or may not belong to your account.
          </p>
          <button
            onClick={() => navigate("/account/orders")}
            className="mt-6 rounded-lg bg-[#F0783C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e5672c]"
          >
            Back to My Orders
          </button>
        </div>
      </div>
    );
  }

  const status = getStatus(order);
  const paymentStatus = getPaymentStatus(order);
  const items = getItems(order);
  const address = getAddress(order);

  const orderNumber = getOrderId(order);
  const orderDate =
    order?.orderDate ||
    order?.createdAt ||
    order?.date ||
    order?.OrderDate;

  const expectedDelivery =
    order?.expectedDelivery ||
    order?.deliveryDate ||
    order?.estimatedDelivery ||
    order?.expectedDate;

  const subtotal = Number(
    order?.subtotal ||
      order?.subTotal ||
      order?.totalAmount ||
      order?.amount ||
      order?.grandTotal ||
      0
  );

  const shippingCharge = Number(
    order?.shippingCharge ||
      order?.shippingCost ||
      order?.deliveryCharge ||
      0
  );

  const discount = Number(
    order?.discount ||
      order?.discountAmount ||
      0
  );

  const tax = Number(
    order?.tax ||
      order?.gstAmount ||
      order?.taxAmount ||
      0
  );

  const calculatedItemsTotal = items.reduce(
    (sum, item) => sum + getPrice(item) * getQuantity(item),
    0
  );

  const totalAmount = Number(
    order?.grandTotal ||
      order?.totalAmount ||
      order?.amount ||
      order?.total ||
      calculatedItemsTotal + shippingCharge + tax - discount
  );

  const activeStep = getActiveStep(status);
  const isCancelled = ["cancelled", "canceled"].includes(status);
  const isReturned = ["returned", "refunded"].includes(status);

  const statusStyle = isCancelled
    ? "bg-red-50 text-red-600"
    : status === "delivered"
    ? "bg-green-50 text-green-700"
    : status === "shipped" || status === "in transit"
    ? "bg-blue-50 text-blue-700"
    : "bg-orange-50 text-[#E66A30]";

  const paymentStyle = paymentStatus.toLowerCase().includes("paid")
    ? "bg-green-50 text-green-700"
    : paymentStatus.toLowerCase().includes("fail")
    ? "bg-red-50 text-red-600"
    : "bg-yellow-50 text-yellow-700";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] px-3 py-5 sm:px-5 lg:px-7">
      <style>
        {`
          @media print {
            body { background: white !important; }
            .no-print { display: none !important; }
            .print-area { padding: 0 !important; }
            .print-card { box-shadow: none !important; border: 1px solid #ddd !important; }
          }
        `}
      </style>

      <div className="print-area mx-auto max-w-6xl">
        {/* PAGE HEADER */}
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/account/orders")}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 transition hover:border-orange-200 hover:text-[#F0783C]"
            >
              <ArrowLeft size={17} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-gray-900">
                Order Details
              </h1>
              <p className="mt-0.5 text-xs text-gray-500">
                View your order information and delivery progress
              </p>
            </div>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-[#F0783C]"
          >
            <Printer size={15} />
            Print Invoice
          </button>
        </div>

        {/* ORDER SUMMARY */}
        <div className="print-card mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Hash size={14} />
                Order ID
              </div>
              <h2 className="mt-1 text-lg font-bold text-gray-900">
                {orderNumber || "N/A"}
              </h2>
              <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                <CalendarDays size={14} />
                Placed on {formatDate(orderDate)}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold capitalize ${statusStyle}`}
              >
                {status}
              </span>
              <span
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold ${paymentStyle}`}
              >
                Payment: {paymentStatus}
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-gray-100 pt-4 sm:grid-cols-3">
            <div>
              <p className="text-[11px] text-gray-500">Total Amount</p>
              <p className="mt-1 text-lg font-bold text-gray-900">
                {formatPrice(totalAmount)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500">Payment Method</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {order?.paymentMethod ||
                  order?.paymentType ||
                  order?.payment?.method ||
                  "Not specified"}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-500">
                Expected Delivery
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {expectedDelivery ? formatDate(expectedDelivery) : "To be updated"}
              </p>
            </div>
          </div>
        </div>

        {/* TRACKING TIMELINE */}
        <div className="print-card mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-5 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
              <Truck size={18} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">
                Order Tracking
              </h3>
              <p className="text-[11px] text-gray-500">
                Track your order journey
              </p>
            </div>
          </div>

          {isCancelled || isReturned ? (
            <div className={`rounded-lg p-4 ${isCancelled ? "bg-red-50" : "bg-purple-50"}`}>
              <div className="flex items-center gap-2">
                <XCircle
                  size={20}
                  className={isCancelled ? "text-red-500" : "text-purple-500"}
                />
                <p className={`text-sm font-bold ${isCancelled ? "text-red-700" : "text-purple-700"}`}>
                  {isCancelled ? "This order has been cancelled." : "This order has been returned or refunded."}
                </p>
              </div>
              {order?.cancelReason && (
                <p className="mt-2 text-xs text-gray-600">
                  Reason: {order.cancelReason}
                </p>
              )}
            </div>
          ) : (
            <div className="relative">
              {statusSteps.map((step, index) => {
                const Icon = step.icon;
                const completed = index <= activeStep;
                const current = index === activeStep;

                return (
                  <div key={step.title} className="relative flex gap-3 pb-6 last:pb-0">
                    {index !== statusSteps.length - 1 && (
                      <div
                        className={`absolute left-[15px] top-8 h-full w-[2px] ${
                          index < activeStep ? "bg-[#F0783C]" : "bg-gray-200"
                        }`}
                      />
                    )}

                    <div
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? "bg-[#F0783C] text-white"
                          : "border border-gray-200 bg-white text-gray-400"
                      }`}
                    >
                      <Icon size={15} />
                    </div>

                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-xs font-bold ${
                            completed ? "text-gray-900" : "text-gray-400"
                          }`}
                        >
                          {step.title}
                        </p>
                        {current && (
                          <span className="rounded-full bg-orange-50 px-2 py-0.5 text-[9px] font-bold text-[#F0783C]">
                            Current Status
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-gray-500">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg bg-[#f8f9fb] p-3 sm:grid-cols-2">
            <div>
              <p className="text-[10px] text-gray-500">Courier Partner</p>
              <p className="mt-1 text-xs font-semibold text-gray-800">
                {order?.courier || order?.courierName || order?.shippingPartner || "Not assigned"}
              </p>
            </div>
            <div>
              <p className="text-[10px] text-gray-500">Tracking Number</p>
              <p className="mt-1 text-xs font-semibold text-gray-800">
                {order?.trackingId || order?.trackingNumber || order?.awbNumber || "Not available"}
              </p>
            </div>
          </div>
        </div>

        {/* PRODUCTS */}
        <div className="print-card mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Package size={18} className="text-[#F0783C]" />
            <h3 className="text-sm font-bold text-gray-900">
              Ordered Items ({items.length})
            </h3>
          </div>

          {items.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {items.map((item, index) => {
                const image = getProductImage(item);
                const quantity = getQuantity(item);
                const price = getPrice(item);

                return (
                  <div
                    key={item?.id || item?.productId || index}
                    className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                      {image ? (
                        <img
                          src={image}
                          alt={getProductName(item)}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <Package size={23} className="text-gray-300" />
                      )}
                    </div>

                    <div className="min-w-[140px] flex-1">
                      <h4 className="text-xs font-bold text-gray-900">
                        {getProductName(item)}
                      </h4>
                      <p className="mt-1 text-[11px] text-gray-500">
                        Quantity: {quantity}
                      </p>
                      {item?.variant && (
                        <p className="mt-1 text-[10px] text-gray-500">
                          Variant: {item.variant}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <p className="text-xs font-bold text-gray-900">
                        {formatPrice(price * quantity)}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-500">
                        {formatPrice(price)} × {quantity}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg bg-gray-50 p-5 text-center text-xs text-gray-500">
              Product item details are not available for this order.
            </div>
          )}
        </div>

        {/* ADDRESS AND PAYMENT */}
        <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="print-card rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <MapPin size={18} className="text-[#F0783C]" />
              <h3 className="text-sm font-bold text-gray-900">
                Delivery Address
              </h3>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
                <UserRound size={17} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-gray-900">
                  {address.name || "Customer"}
                </p>
                {address.address && (
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    {address.address}
                    {address.address2 ? `, ${address.address2}` : ""}
                    {address.city ? `, ${address.city}` : ""}
                    {address.state ? `, ${address.state}` : ""}
                    {address.pincode ? ` - ${address.pincode}` : ""}
                    {address.country ? `, ${address.country}` : ""}
                  </p>
                )}
                {address.fullAddress && (
                  <p className="mt-2 text-xs leading-5 text-gray-600">
                    {address.fullAddress}
                  </p>
                )}

                {address.phone && (
                  <p className="mt-3 flex items-center gap-2 text-[11px] text-gray-500">
                    <Phone size={13} />
                    {address.phone}
                  </p>
                )}
                {address.email && (
                  <p className="mt-2 flex items-center gap-2 break-all text-[11px] text-gray-500">
                    <Mail size={13} />
                    {address.email}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="print-card rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="mb-3 flex items-center gap-2">
              <Receipt size={18} className="text-[#F0783C]" />
              <h3 className="text-sm font-bold text-gray-900">
                Payment Summary
              </h3>
            </div>

            <DetailRow
              label="Subtotal"
              value={formatPrice(subtotal || calculatedItemsTotal)}
            />
            <DetailRow
              label="Shipping Charge"
              value={formatPrice(shippingCharge)}
            />
            <DetailRow label="Tax / GST" value={formatPrice(tax)} />
            <DetailRow label="Discount" value={`- ${formatPrice(discount)}`} />

            <div className="mt-2 flex items-center justify-between border-t border-dashed border-gray-200 pt-3">
              <span className="text-xs font-bold text-gray-900">
                Total Amount
              </span>
              <span className="text-lg font-bold text-[#F0783C]">
                {formatPrice(totalAmount)}
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-gray-50 p-3">
              <CreditCard size={16} className="text-gray-500" />
              <div>
                <p className="text-[10px] text-gray-500">
                  Payment Method
                </p>
                <p className="mt-0.5 text-xs font-semibold text-gray-800">
                  {order?.paymentMethod ||
                    order?.paymentType ||
                    order?.payment?.method ||
                    "Not specified"}
                </p>
              </div>
              <span className={`ml-auto rounded-full px-2 py-1 text-[9px] font-bold ${paymentStyle}`}>
                {paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* ORDER INFORMATION */}
        <div className="print-card rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={18} className="text-[#F0783C]" />
            <h3 className="text-sm font-bold text-gray-900">
              Additional Order Information
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            <DetailRow
              label="Order ID"
              value={orderNumber}
            />
            <DetailRow
              label="Order Date"
              value={formatDate(orderDate)}
            />
            <DetailRow
              label="Order Status"
              value={status}
            />
            <DetailRow
              label="Payment Status"
              value={paymentStatus}
            />
            <DetailRow
              label="Transaction ID"
              value={
                order?.transactionId ||
                order?.paymentId ||
                order?.razorpayPaymentId ||
                "Not available"
              }
            />
            <DetailRow
              label="Order Note"
              value={order?.note || order?.customerNote || "No note"}
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => navigate("/account/orders")}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 transition hover:border-orange-300 hover:text-[#F0783C]"
          >
            <ArrowLeft size={15} />
            Back to My Orders
          </button>

          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#e5672c]"
          >
            <ShoppingBag size={15} />
            Continue Shopping
          </button>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 text-center text-[10px] text-gray-400">
          <Clock3 size={12} />
          Order information is shown from your saved order record.
        </div>
      </div>
    </div>
  );
}
