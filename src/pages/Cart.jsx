
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  ShieldCheck,
  Truck,
  MapPin,
  ArrowRight,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { removeFromCart, updateQty } from "../store/store";

export default function Cart() {
  const { items = [] } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Price calculations
  const subtotal = items.reduce(
    (total, item) =>
      total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const gst = subtotal * 0.18;
  const shipping = subtotal >= 2000 ? 0 : 99;
  const total = subtotal + gst + shipping;

  const formatPrice = (amount) =>
    Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // Quantity update
  const handleQuantity = (item, change) => {
    const minimumQty = Number(item.moq) || 1;
    const currentQty = Number(item.quantity) || minimumQty;
    const newQty = Math.max(minimumQty, currentQty + change);

    dispatch(
      updateQty({
        id: item.id,
        quantity: newQty,
      })
    );
  };

  // Remove item
  const handleRemove = (id) => {
    dispatch(removeFromCart(id));
  };

  // Empty Cart
  if (!items.length) {
    return (
      <div className="min-h-[65vh] bg-[#f1f3f6] px-4 py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center bg-white px-5 py-16 text-center">
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-50 text-orange-600">
            <ShoppingBag size={36} />
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Your cart is empty!
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Looks like you haven't added any packaging products yet.
          </p>

          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-sm bg-orange-600 px-8 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-orange-700"
          >
            Shop Now
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-5 sm:px-5 sm:py-7">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADING */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
              My Cart
              <span className="ml-2 text-sm font-medium text-slate-500">
                ({items.length} Items)
              </span>
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Review your packaging products before placing your order.
            </p>
          </div>

          <Link
            to="/shop"
            className="text-xs font-bold text-orange-600 hover:text-orange-700"
          >
            Continue Shopping
          </Link>
        </div>

        {/* MAIN LAYOUT */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_340px]">

          {/* LEFT: CART PRODUCTS */}
          <div className="space-y-3">

            {/* DELIVERY LOCATION */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2">
                <MapPin size={17} className="text-orange-600" />

                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Delivery Information
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Your delivery address can be confirmed at checkout.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="border border-orange-600 px-3 py-1.5 text-[11px] font-bold text-orange-600 transition hover:bg-orange-50"
              >
                Add Address
              </button>
            </div>

            {/* PRODUCT LIST */}
            <div className="border border-slate-200 bg-white">

              <div className="border-b border-slate-200 px-4 py-3">
                <h2 className="text-sm font-bold text-slate-800">
                  Shopping Cart
                </h2>
              </div>

              {items.map((item, index) => {
                const minimumQty = Number(item.moq) || 1;
                const quantity = Number(item.quantity) || minimumQty;
                const itemPrice = Number(item.price || 0);
                const itemTotal = itemPrice * quantity;

                const productUrl = `/product/${encodeURIComponent(
                  item.slug || item.id
                )}`;

                return (
                  <div
                    key={item.id}
                    className={`p-4 ${
                      index !== items.length - 1
                        ? "border-b border-slate-200"
                        : ""
                    }`}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row">

                      {/* IMAGE */}
                      <Link
                        to={productUrl}
                        className="flex h-28 w-full shrink-0 items-center justify-center bg-white p-2 sm:h-28 sm:w-28"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                      </Link>

                      {/* PRODUCT DETAILS */}
                      <div className="min-w-0 flex-1">
                        <Link
                          to={productUrl}
                          className="text-sm font-semibold leading-5 text-slate-800 hover:text-orange-600"
                        >
                          {item.name}
                        </Link>

                        <p className="mt-1 text-[11px] text-slate-500">
                          Pack Size: {item.packSize || "-"}
                        </p>

                        <p className="mt-1 text-[11px] text-slate-500">
                          Minimum Order Quantity: {minimumQty}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                          <span className="text-xs text-slate-500">
                            ₹{formatPrice(itemPrice)} / unit
                          </span>

                          <span className="text-sm font-bold text-slate-900">
                            ₹{formatPrice(itemTotal)}
                          </span>
                        </div>

                        {/* QUANTITY */}
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] text-slate-500">
                              Qty:
                            </span>

                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantity(item, -1)
                                }
                                disabled={quantity <= minimumQty}
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-orange-500 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-30"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={13} />
                              </button>

                              <span className="min-w-6 text-center text-xs font-bold text-slate-800">
                                {quantity}
                              </span>

                              <button
                                type="button"
                                onClick={() =>
                                  handleQuantity(item, 1)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 text-slate-600 transition hover:border-orange-500 hover:text-orange-600"
                                aria-label="Increase quantity"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            className="flex items-center gap-1.5 text-[11px] font-bold text-slate-600 transition hover:text-red-600"
                          >
                            <Trash2 size={14} />
                            REMOVE
                          </button>
                        </div>
                      </div>

                      {/* PRICE */}
                      <div className="sm:min-w-[125px] sm:text-right">
                        <p className="text-[10px] text-slate-400">
                          Item Total
                        </p>

                        <p className="mt-1 text-base font-bold text-slate-900">
                          ₹{formatPrice(itemTotal)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* CONTINUE SHOPPING */}
              <div className="flex justify-end border-t border-slate-200 px-4 py-3">
                <Link
                  to="/shop"
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Add More Products
                </Link>
              </div>
            </div>

            {/* SHIPPING MESSAGE */}
            <div className="flex items-start gap-2 border border-slate-200 bg-white px-4 py-3">
              <Truck size={17} className="mt-0.5 shrink-0 text-emerald-600" />

              <div>
                <p className="text-xs font-bold text-slate-800">
                  {shipping === 0
                    ? "Congratulations! Free delivery unlocked."
                    : `Shop for ₹${formatPrice(2000 - subtotal)} more to get free delivery.`}
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  Free shipping on orders of ₹2,000 or more.
                </p>
              </div>
            </div>
          </div>

          {/* RIGHT: PRICE DETAILS */}
          <aside className="border border-slate-200 bg-white lg:sticky lg:top-5">

            <div className="border-b border-slate-200 px-4 py-3">
              <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Price Details
              </h2>
            </div>

            <div className="space-y-4 px-4 py-4">

              <div className="flex justify-between gap-3 text-xs">
                <span className="text-slate-600">
                  Price ({items.length} items)
                </span>

                <span className="font-semibold text-slate-800">
                  ₹{formatPrice(subtotal)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-xs">
                <span className="text-slate-600">
                  GST (18%)
                </span>

                <span className="font-semibold text-slate-800">
                  ₹{formatPrice(gst)}
                </span>
              </div>

              <div className="flex justify-between gap-3 text-xs">
                <span className="text-slate-600">
                  Delivery Charges
                </span>

                <span
                  className={`font-semibold ${
                    shipping === 0
                      ? "text-emerald-600"
                      : "text-slate-800"
                  }`}
                >
                  {shipping === 0 ? "FREE" : `₹${formatPrice(shipping)}`}
                </span>
              </div>

              <div className="border-t border-dashed border-slate-300 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-bold text-slate-900">
                    Total Amount
                  </span>

                  <span className="text-lg font-bold text-slate-900">
                    ₹{formatPrice(total)}
                  </span>
                </div>
              </div>

              {shipping === 0 && (
                <p className="text-[11px] font-semibold text-emerald-600">
                  You saved ₹99 on delivery!
                </p>
              )}

              {/* PLACE ORDER */}
              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="flex w-full items-center justify-center gap-2 rounded-sm bg-orange-600 px-4 py-3 text-xs font-bold uppercase tracking-wide text-white shadow-sm transition hover:bg-orange-700 active:scale-[0.99]"
              >
                Place Order
                <ArrowRight size={15} />
              </button>

              <div className="flex items-center justify-center gap-1.5 border-t border-slate-100 pt-3 text-[10px] text-slate-500">
                <ShieldCheck size={14} className="text-emerald-600" />
                Safe and secure shopping
              </div>
            </div>
          </aside>
        </div>

        {/* BOTTOM TRUST */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-5 border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <ShieldCheck size={14} className="text-emerald-600" />
            Secure Shopping
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <Truck size={14} className="text-orange-600" />
            Reliable Delivery
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500">
            <ShoppingBag size={14} className="text-orange-600" />
            Quality Packaging
          </div>
        </div>
      </div>
    </div>
  );
}
