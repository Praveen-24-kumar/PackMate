
import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";

import {
  Heart,
  ShoppingCart,
  Star,
  Truck,
  ShieldCheck,
  Minus,
  Plus,
  ArrowLeft,
  Package,
  Tag,
  ChevronRight,
} from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { addToCart, toggleWishlist } from "../store/store";

import {
  getProduct,
  getTierPrice,
  products,
} from "../data/products";

import ProductCard from "../components/ProductCard";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

export default function ProductDetails() {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const product = useMemo(() => getProduct(slug), [slug]);

  const [qty, setQty] = useState(1);

  const wishlistItems = useSelector(
    (state) => state.wishlist?.items || []
  );

  const wished = product
    ? wishlistItems.some((item) => item.id === product.id)
    : false;

  const minimumQty = Math.max(Number(product?.moq) || 1, 1);
  const availableStock = Math.max(Number(product?.stock) || 0, 0);

  useEffect(() => {
    if (product) {
      setQty(minimumQty);
    }
  }, [product?.id, minimumQty]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];

    const sameCategory = products.filter(
      (item) =>
        item.id !== product.id &&
        item.category === product.category
    );

    const otherProducts = products.filter(
      (item) =>
        item.id !== product.id &&
        item.category !== product.category
    );

    return [...sameCategory, ...otherProducts].slice(0, 4);
  }, [product]);

  if (!product) {
    return (
      <div className="min-h-[60vh] bg-[#f1f3f6] px-4 py-12">
        <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white p-8 text-center">
          <Package size={45} className="mx-auto mb-3 text-slate-300" />
          <h2 className="text-xl font-bold text-slate-900">
            Product Not Found
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            This product is unavailable or the link is incorrect.
          </p>
          <Link
            to="/shop"
            className="mt-5 inline-flex rounded-md bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
          >
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const unitPrice = Number(getTierPrice(product, qty)) || 0;
  const totalPrice = unitPrice * qty;

  const discount =
    product.mrp > product.price
      ? Math.round(
          ((product.mrp - product.price) / product.mrp) * 100
        )
      : 0;

  const isInStock = availableStock >= minimumQty;
  const canIncrease = qty < availableStock;

  const decreaseQty = () => {
    setQty((current) => Math.max(minimumQty, current - 1));
  };

  const increaseQty = () => {
    setQty((current) => Math.min(availableStock, current + 1));
  };

  const handleAddToCart = () => {
    if (!isInStock || qty > availableStock) return;

    dispatch(
      addToCart({
        id: product.id,
        slug: product.slug,
        name: product.name,
        image: product.image,
        price: unitPrice,
        packSize: product.packSize,
        moq: product.moq,
        quantity: qty,
      })
    );
  };

  const handleWishlist = () => {
    dispatch(toggleWishlist(product));
  };

  return (
    <div className="min-h-screen bg-[#f1f3f6] pb-8">

      {/* BREADCRUMB */}
      <div className="mx-auto max-w-[1250px] px-3 pt-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
          <Link to="/" className="hover:text-orange-600">
            Home
          </Link>
          <ChevronRight size={12} />
          <Link to="/shop" className="hover:text-orange-600">
            Shop
          </Link>
          <ChevronRight size={12} />
          <span className="font-semibold text-slate-700">
            {product.name}
          </span>
        </div>

        <Link
          to="/shop"
          className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-orange-600"
        >
          <ArrowLeft size={14} />
          Back to Shop
        </Link>
      </div>

      {/* PRODUCT DETAILS */}
      <section className="mx-auto mt-3 max-w-[1250px] px-3 sm:px-5">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[0.9fr_1.1fr]">

          {/* IMAGE */}
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="relative flex h-[280px] items-center justify-center overflow-hidden rounded-md bg-slate-50 sm:h-[350px]">

              {product.badge && (
                <span className="absolute left-3 top-3 rounded bg-orange-600 px-2.5 py-1 text-[9px] font-bold uppercase text-white">
                  {product.badge}
                </span>
              )}

              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border bg-white shadow-sm ${
                  wished
                    ? "border-orange-200 text-orange-600"
                    : "border-slate-200 text-slate-500 hover:text-orange-600"
                }`}
              >
                <Heart
                  size={16}
                  fill={wished ? "currentColor" : "none"}
                />
              </button>

              {discount > 0 && (
                <span className="absolute bottom-3 left-3 rounded bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                  {discount}% OFF
                </span>
              )}

              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-contain p-5"
              />
            </div>

            <p className="mt-2 text-center text-[10px] text-slate-400">
              Product image for reference
            </p>
          </div>

          {/* PRODUCT INFO */}
          <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">

            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase text-orange-700">
                {product.category} Packaging
              </span>

              <span className="text-[10px] text-slate-400">
                SKU: {product.id.toUpperCase()}
              </span>
            </div>

            {/* TITLE */}
            <h1 className="mt-3 text-xl font-extrabold leading-snug text-slate-900 sm:text-2xl">
              {product.name}
            </h1>

            {/* RATING */}
            <div className="mt-2 flex items-center gap-2">
              <span className="flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-1 text-[10px] font-bold text-white">
                {product.rating || "4.5"}
                <Star size={10} fill="currentColor" />
              </span>

              <span className="text-[11px] text-slate-500">
                {product.reviews || 0} Reviews
              </span>

              <span className="text-[11px] text-slate-300">|</span>

              <span
                className={`text-[11px] font-semibold ${
                  isInStock ? "text-emerald-600" : "text-red-500"
                }`}
              >
                {isInStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>

            {/* DESCRIPTION */}
            <p className="mt-3 text-xs leading-6 text-slate-600">
              {product.description}
            </p>

            <div className="my-4 border-t border-slate-100" />

            {/* PRICE */}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-2xl font-black text-slate-900">
                  {formatPrice(totalPrice)}
                </strong>

                {discount > 0 && (
                  <>
                    <del className="text-xs text-slate-400">
                      {formatPrice(product.mrp)}
                    </del>
                    <span className="rounded bg-emerald-50 px-1.5 py-1 text-[10px] font-bold text-emerald-700">
                      {discount}% OFF
                    </span>
                  </>
                )}
              </div>

              <p className="mt-1 text-[11px] text-slate-500">
                {formatPrice(unitPrice)} per unit × {qty} units
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                Listed pack price: {formatPrice(product.price)} /{" "}
                {product.packSize} pieces
              </p>
            </div>

            {/* SPECIFICATIONS */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Material", product.material],
                ["Size", product.size],
                ["Thickness", product.thickness],
                ["Pack Size", `${product.packSize} pcs`],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-md border border-slate-100 bg-slate-50 px-2.5 py-2"
                >
                  <p className="text-[10px] text-slate-500">{label}</p>
                  <p className="mt-1 text-xs font-bold text-slate-800">
                    {value || "N/A"}
                  </p>
                </div>
              ))}
            </div>

            {/* BULK PRICING */}
            <div className="mt-3 flex items-start gap-2 rounded-md border border-orange-100 bg-orange-50 p-3">
              <Tag size={15} className="mt-0.5 shrink-0 text-orange-600" />
              <div>
                <p className="text-xs font-bold text-orange-800">
                  Bulk Pricing Available
                </p>
                <p className="mt-1 text-[10px] leading-4 text-orange-700">
                  Order in larger quantities to get better per-unit pricing.
                </p>
              </div>
            </div>

            {/* QUANTITY */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Quantity
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  Minimum order: {minimumQty} units
                </p>
              </div>

              <div className="flex h-9 items-center overflow-hidden rounded-md border border-slate-200">
                <button
                  type="button"
                  onClick={decreaseQty}
                  disabled={qty <= minimumQty}
                  className="flex h-full w-9 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <Minus size={14} />
                </button>

                <span className="min-w-[55px] text-center text-xs font-bold">
                  {qty}
                </span>

                <button
                  type="button"
                  onClick={increaseQty}
                  disabled={!canIncrease}
                  className="flex h-full w-9 items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* TOTAL */}
            <div className="mt-3 flex items-center justify-between rounded-md bg-slate-50 px-3 py-2.5">
              <span className="text-xs font-semibold text-slate-600">
                Total Amount
              </span>
              <strong className="text-base font-black text-slate-900">
                {formatPrice(totalPrice)}
              </strong>
            </div>

            {/* ACTION BUTTONS */}
            <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!isInStock || qty > availableStock}
                className="flex h-10 items-center justify-center gap-2 rounded-md bg-orange-600 px-3 text-xs font-bold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingCart size={15} />
                {isInStock ? "Add to Cart" : "Out of Stock"}
              </button>

              <button
                type="button"
                onClick={handleWishlist}
                aria-label="Toggle wishlist"
                className={`flex h-10 w-11 items-center justify-center rounded-md border ${
                  wished
                    ? "border-orange-200 bg-orange-50 text-orange-600"
                    : "border-slate-200 text-slate-600 hover:text-orange-600"
                }`}
              >
                <Heart
                  size={17}
                  fill={wished ? "currentColor" : "none"}
                />
              </button>
            </div>

            {/* TRUST */}
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-3">
              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                <Truck size={14} className="text-orange-600" />
                PAN India Shipping
              </span>

              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                <ShieldCheck size={14} className="text-orange-600" />
                Secure Checkout
              </span>

              <span className="flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                <Package size={14} className="text-orange-600" />
                Bulk Orders
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* SPECIFICATIONS TABLE */}
      <section className="mx-auto mt-4 max-w-[1250px] px-3 sm:px-5">
        <div className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <h2 className="text-base font-extrabold text-slate-900">
            Product Specifications
          </h2>

          <div className="mt-3 overflow-hidden rounded-md border border-slate-100">
            {[
              ["Product Name", product.name],
              ["SKU", `${product.id.toUpperCase()}-PACK`],
              ["Material", product.material],
              ["Size", product.size],
              ["Thickness", product.thickness],
              ["Pack Size", `${product.packSize} pieces`],
              ["Minimum Order", `${product.moq} units`],
              ["Available Stock", `${availableStock} units`],
            ].map(([label, value]) => (
              <div
                key={label}
                className="grid grid-cols-[40%_60%] border-b border-slate-100 last:border-0 text-xs"
              >
                <div className="bg-slate-50 px-3 py-2.5 font-semibold text-slate-600">
                  {label}
                </div>
                <div className="px-3 py-2.5 font-medium text-slate-800">
                  {value || "Not specified"}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* RELATED PRODUCTS */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto mt-7 max-w-[1250px] px-3 sm:px-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                Recommended for you
              </p>
              <h2 className="mt-1 text-lg font-black text-slate-900">
                Related Products
              </h2>
            </div>

            <Link
              to="/shop"
              className="text-xs font-bold text-orange-600 hover:text-orange-700"
            >
              View All →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
