
import React, { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wallet,
  LockKeyhole,
  MapPinned,
  Receipt,
} from "lucide-react";
import { clearCart } from "../store/store";

const ORANGE = "#F0783C";

const getSavedUser = () => {
  try {
    const primary = localStorage.getItem("packmate_user");
    const fallback = localStorage.getItem("user");

    return JSON.parse(primary || fallback || "{}");
  } catch {
    return {};
  }
};

const generateOrderId = () =>
  `PM${Date.now().toString().slice(-8)}`;

const initialForm = {
  name: "",
  email: "",
  phone: "",
  business: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  gstin: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3.5 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

function SectionHeading({ number, icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
        style={{ background: ORANGE }}
      >
        <Icon size={18} />
      </div>

      <div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-orange-500">
            STEP {number}
          </span>

          <h2 className="text-base font-bold text-gray-900">
            {title}
          </h2>
        </div>

        <p className="mt-0.5 text-xs text-gray-500">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-gray-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className={inputClass}
      />
    </div>
  );
}

export default function Checkout() {
  const { items = [] } = useSelector((state) => state.cart);

  const dispatch = useDispatch();

  const [payment, setPayment] = useState("cod");
  const [placed, setPlaced] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState(initialForm);

  // Load customer details
  useEffect(() => {
    const user = getSavedUser();

    setForm((previous) => ({
      ...previous,

      name:
        user.name ||
        user.fullName ||
        user.firstName ||
        user.username ||
        "",

      email: user.email || user.Email || "",

      phone:
        user.phone ||
        user.mobile ||
        user.mobileNumber ||
        "",

      business:
        user.business ||
        user.companyName ||
        "",

      address: user.address || "",
      city: user.city || "",
      state: user.state || "",

      pincode:
        user.pincode ||
        user.pinCode ||
        "",

      gstin: user.gstin || "",
    }));
  }, []);

  // Price calculations
  const subtotal = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          Number(item.price || 0) *
            Number(item.quantity || 0),
        0
      ),
    [items]
  );

  const gst = subtotal * 0.18;

  const shipping =
    subtotal === 0 || subtotal >= 2000 ? 0 : 99;

  const total = subtotal + gst + shipping;

  const freeShippingRemaining = Math.max(
    0,
    2000 - subtotal
  );

  // Form change
  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Validation
  const validateForm = () => {
    if (!form.name.trim()) {
      return "Please enter your full name.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      return "Please enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, ""))) {
      return "Please enter a valid 10-digit mobile number.";
    }

    if (!form.address.trim()) {
      return "Please enter your delivery address.";
    }

    if (!form.city.trim()) {
      return "Please enter your city.";
    }

    if (!form.state.trim()) {
      return "Please enter your state.";
    }

    if (!/^\d{6}$/.test(form.pincode)) {
      return "Please enter a valid 6-digit PIN code.";
    }

    return "";
  };

  // Place order
  const submitOrder = (e) => {
    e.preventDefault();

    setError("");

    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);

    try {
      const user = getSavedUser();

      const orderId = generateOrderId();

      const orderData = {
        id: orderId,
        orderId,

        date: new Date().toISOString(),
        createdAt: new Date().toISOString(),

        status: "Pending",
        orderStatus: "Pending",

        paymentMethod: payment,
        payment: payment === "cod" ? "COD" : "Online",
        paymentStatus: "Pending",

        customer: form.name,
        customerName: form.name,
        customerEmail: form.email,
        email: form.email,

        customerId:
          user.id ||
          user.userId ||
          user.customerId ||
          null,

        phone: form.phone,
        address: form.address,

        shippingAddress: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },

        business: form.business,
        gstin: form.gstin,

        customerDetails: { ...form },

        items: items.map((item) => ({
          id: item.id,
          productId: item.id,
          slug: item.slug || "",
          name: item.name,
          image: item.image,
          price: Number(item.price || 0),
          quantity: Number(item.quantity || 1),
          packSize: item.packSize || "",
          moq: item.moq || 1,

          total:
            Number(item.price || 0) *
            Number(item.quantity || 1),
        })),

        subtotal,
        gst,
        shipping,
        total,
        currency: "INR",
      };

      const existingOrders = JSON.parse(
        localStorage.getItem("packmate_orders") || "[]"
      );

      const updatedOrders = [
        orderData,
        ...(Array.isArray(existingOrders)
          ? existingOrders
          : []),
      ];

      localStorage.setItem(
        "packmate_orders",
        JSON.stringify(updatedOrders)
      );

      localStorage.setItem(
        "last_order",
        JSON.stringify(orderData)
      );

      dispatch(clearCart());

      window.dispatchEvent(
        new Event("packmate-orders-updated")
      );

      setOrder(orderData);
      setPlaced(true);
    } catch (err) {
      console.error("Order placement error:", err);

      setError(
        "Unable to place your order. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Order success page
  if (placed && order) {
    return (
      <div className="min-h-screen bg-[#f5f6f8] px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">

          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
            <CheckCircle2
              size={44}
              className="text-green-500"
            />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Order Placed Successfully!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Thank you for shopping with PackMate.
            Your order has been received.
          </p>

          <div className="mt-7 rounded-xl border border-gray-100 bg-gray-50 p-5 text-left">

            <div className="flex justify-between gap-3 border-b border-gray-200 pb-3">
              <span className="text-sm text-gray-500">
                Order ID
              </span>

              <span className="text-sm font-bold text-gray-900">
                #{order.orderId}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">
                Payment Method
              </span>

              <span className="text-sm font-semibold text-gray-800">
                {order.payment}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-b border-gray-200 py-3">
              <span className="text-sm text-gray-500">
                Payment Status
              </span>

              <span className="text-sm font-semibold text-orange-500">
                {order.paymentStatus}
              </span>
            </div>

            <div className="flex justify-between gap-3 pt-3">
              <span className="text-sm font-semibold text-gray-700">
                Total Amount
              </span>

              <span className="text-lg font-bold text-gray-900">
                ₹
                {order.total.toLocaleString("en-IN", {
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/orders"
              className="flex flex-1 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold text-white"
              style={{ background: ORANGE }}
            >
              View My Orders
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/shop"
              className="flex flex-1 items-center justify-center rounded-lg border border-gray-200 px-5 py-3 text-sm font-bold text-gray-700 hover:bg-gray-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Empty cart
  if (!items.length) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-[#f5f6f8] px-4">
        <div className="max-w-sm text-center">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-50">
            <ShoppingBag
              size={34}
              className="text-orange-500"
            />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            Your cart is empty
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Add some products to your cart before checkout.
          </p>

          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-bold text-white"
            style={{ background: ORANGE }}
          >
            Explore Products
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6f8] pb-12">

      {/* Checkout Header */}
      {/* <div className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 lg:px-6">

          <Link to="/" className="flex items-center gap-2">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white"
              style={{ background: ORANGE }}
            >
              <Package size={23} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-tight text-gray-900">
                Pack<span style={{ color: ORANGE }}>Mate</span>
              </h1>

              <p className="text-[10px] font-semibold tracking-widest text-gray-400">
                SMART PACKAGING SOLUTIONS
              </p>
            </div>
          </Link>

          <Link
            to="/cart"
            className="flex items-center gap-2 text-xs font-bold text-gray-600 transition hover:text-orange-500"
          >
            <ArrowLeft size={15} />
            Back to Cart
          </Link>
        </div>
      </div> */}

      <div className="mx-auto max-w-7xl px-4 py-7 lg:px-6">

        {/* Page Heading */}
        {/* <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-gray-900">
            Complete Your Order
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Provide your delivery details and confirm your order.
          </p>
        </div> */}

        {/* Checkout Progress */}
        <div className="mb-7 rounded-xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
          <div className="flex items-center justify-between">

            {[
              { label: "Shopping Cart", done: true },
              { label: "Delivery Details", active: true },
              { label: "Order Complete" },
            ].map((step, index) => (
              <React.Fragment key={step.label}>

                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                      step.done
                        ? "bg-green-500 text-white"
                        : step.active
                        ? "bg-orange-500 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {step.done ? (
                      <CheckCircle2 size={16} />
                    ) : (
                      index + 1
                    )}
                  </div>

                  <span
                    className={`hidden text-xs font-bold sm:block ${
                      step.active || step.done
                        ? "text-gray-800"
                        : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {index !== 2 && (
                  <div className="mx-3 h-px flex-1 bg-gray-200" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        <form onSubmit={submitOrder}>
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">

            {/* LEFT SIDE */}
            <div className="space-y-5">

              {/* Delivery Address */}
              <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

                <SectionHeading
                  number="01"
                  icon={MapPin}
                  title="Delivery Address"
                  subtitle="Where should we deliver your order?"
                />

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <Field
                    label="Full Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />

                  <Field
                    label="Mobile Number"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10-digit mobile number"
                    required
                  />

                  <Field
                    label="Email Address"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    required
                    type="email"
                  />

                  <Field
                    label="Business / Company Name"
                    name="business"
                    value={form.business}
                    onChange={handleChange}
                    placeholder="Company name (optional)"
                  />

                  <div className="sm:col-span-2">
                    <Field
                      label="Complete Address"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="House no., street, area, landmark"
                      required
                    />
                  </div>

                  <Field
                    label="City"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    required
                  />

                  <Field
                    label="State"
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="Enter state"
                    required
                  />

                  <Field
                    label="PIN Code"
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    required
                  />

                  <Field
                    label="GSTIN"
                    name="gstin"
                    value={form.gstin}
                    onChange={handleChange}
                    placeholder="GSTIN (optional)"
                  />
                </div>

                <div className="mt-5 flex items-start gap-2 rounded-lg bg-orange-50 p-3">
                  <MapPinned
                    size={17}
                    className="mt-0.5 shrink-0 text-orange-500"
                  />

                  <p className="text-xs leading-5 text-gray-600">
                    Please ensure your address and PIN code are correct
                    to avoid delivery delays.
                  </p>
                </div>
              </section>

              {/* Payment Method */}
              <section className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

                <SectionHeading
                  number="02"
                  icon={CreditCard}
                  title="Payment Method"
                  subtitle="Choose how you want to pay"
                />

                <div className="mt-6 space-y-3">

                  {/* COD */}
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      payment === "cod"
                        ? "border-orange-400 bg-orange-50/50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={payment === "cod"}
                      onChange={() => setPayment("cod")}
                      className="h-4 w-4 accent-orange-500"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-green-600">
                      <Wallet size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-gray-900">
                        Cash on Delivery
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        Pay when your order is delivered.
                      </p>
                    </div>

                    {payment === "cod" && (
                      <CheckCircle2
                        size={19}
                        className="text-orange-500"
                      />
                    )}
                  </label>

                  {/* Online Payment */}
                  <label
                    className={`flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition ${
                      payment === "online"
                        ? "border-orange-400 bg-orange-50/50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="online"
                      checked={payment === "online"}
                      onChange={() => setPayment("online")}
                      className="h-4 w-4 accent-orange-500"
                    />

                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <CreditCard size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-gray-900">
                        Online Payment
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        UPI, Debit Card, Credit Card and Net Banking.
                      </p>
                    </div>

                    {payment === "online" && (
                      <CheckCircle2
                        size={19}
                        className="text-orange-500"
                      />
                    )}
                  </label>
                </div>

                <p className="mt-4 rounded-lg bg-gray-50 p-3 text-xs leading-5 text-gray-500">
                  Online payment is currently a demo selection.
                  A payment gateway such as Razorpay must be integrated
                  before accepting real online payments.
                </p>
              </section>

              {/* Trust Information */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                {[
                  {
                    icon: ShieldCheck,
                    title: "Secure Ordering",
                    desc: "Your details stay protected",
                  },
                  {
                    icon: Truck,
                    title: "Reliable Delivery",
                    desc: "Order delivery updates",
                  },
                  {
                    icon: Receipt,
                    title: "GST Invoice",
                    desc: "Business-friendly billing",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-3"
                  >
                    <item.icon
                      size={21}
                      className="shrink-0 text-orange-500"
                    />

                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        {item.title}
                      </p>

                      <p className="mt-0.5 text-[10px] text-gray-500">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT SIDE - ORDER SUMMARY */}
            <aside className="space-y-4 lg:sticky lg:top-5">

              <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">

                <div className="border-b border-gray-100 px-5 py-4">
                  <div className="flex items-center justify-between">

                    <h2 className="font-bold text-gray-900">
                      Order Summary
                    </h2>

                    <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-600">
                      {items.length} Items
                    </span>
                  </div>
                </div>

                {/* Products */}
                <div className="max-h-[340px] space-y-4 overflow-y-auto p-5">

                  {items.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="flex gap-3"
                    >
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-100 bg-gray-50">

                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <Package
                            size={24}
                            className="text-gray-300"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">

                        <h3 className="line-clamp-2 text-xs font-bold text-gray-800">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-[11px] text-gray-500">
                          Qty: {item.quantity}
                          {item.packSize ? ` • ${item.packSize}` : ""}
                        </p>

                        <p className="mt-1 text-sm font-bold text-gray-900">
                          ₹
                          {(
                            Number(item.price || 0) *
                            Number(item.quantity || 1)
                          ).toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Price Details */}
                <div className="border-t border-gray-100 p-5">

                  {freeShippingRemaining > 0 && (
                    <div className="mb-4 rounded-lg bg-orange-50 p-3">

                      <div className="flex items-center gap-2 text-xs font-semibold text-orange-700">
                        <Truck size={15} />

                        Add ₹
                        {freeShippingRemaining.toLocaleString("en-IN")}
                        {" "}more for free shipping
                      </div>

                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-orange-100">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(
                              (subtotal / 2000) * 100,
                              100
                            )}%`,
                            background: ORANGE,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="space-y-3 text-sm">

                    <div className="flex justify-between text-gray-500">
                      <span>Subtotal</span>

                      <span className="font-semibold text-gray-800">
                        ₹
                        {subtotal.toLocaleString("en-IN", {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>GST (18%)</span>

                      <span className="font-semibold text-gray-800">
                        ₹
                        {gst.toLocaleString("en-IN", {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-500">
                      <span>Shipping</span>

                      {shipping === 0 ? (
                        <span className="font-bold text-green-600">
                          FREE
                        </span>
                      ) : (
                        <span className="font-semibold text-gray-800">
                          ₹{shipping}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="my-4 border-t border-dashed border-gray-200" />

                  <div className="flex items-center justify-between">

                    <span className="font-bold text-gray-900">
                      Total Amount
                    </span>

                    <span className="text-xl font-black text-gray-900">
                      ₹
                      {total.toLocaleString("en-IN", {
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>

                  <p className="mt-1 text-right text-[10px] text-gray-400">
                    Inclusive of applicable GST
                  </p>

                  {error && (
                    <div className="mt-4 rounded-lg border border-red-100 bg-red-50 p-3 text-xs font-medium text-red-600">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{ background: ORANGE }}
                  >
                    {submitting
                      ? "Placing Order..."
                      : "Place Your Order"}

                    {!submitting && (
                      <ArrowRight size={17} />
                    )}
                  </button>


                  <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-gray-400">
                    <LockKeyhole size={12} />
                    Safe and secure checkout
                  </div>
                </div>
              </div>

              {/* Trust Card */}
              <div className="rounded-xl border border-green-100 bg-green-50 p-4">
                <div className="flex items-start gap-3">

                  <ShieldCheck
                    size={20}
                    className="shrink-0 text-green-600"
                  />

                  <div>
                    <p className="text-xs font-bold text-green-800">
                      Shopping with confidence
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-green-700">
                      Your order details will be saved so you can view
                      your purchase in your order history.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
