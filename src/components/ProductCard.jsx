
import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star, Package, ArrowUpRight } from "lucide-react";

import { useDispatch, useSelector } from "react-redux";
import { addToCart, toggleWishlist } from "../store/store";
import { getTierPrice } from "../data/products";

export default function ProductCard({ product }) {
  const dispatch = useDispatch();

  const wished = useSelector((state) =>
    state.wishlist.items.some((item) => item.id === product.id)
  );

  const productUrl = `/product/${product.slug || product.id}`;

  const add = () => {
    if (!product.stock) return;

    dispatch(
      addToCart({
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
        packSize: product.packSize,
        moq: product.moq,
        quantity: 1,
      })
    );
  };

  const discount =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const bulkPrice = getTierPrice(product, Math.max(product.moq || 1, 100));

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg">

      {/* PRODUCT IMAGE */}
      <div className="relative overflow-hidden bg-slate-50">
        <Link
          to={productUrl}
          className="flex aspect-[4/3] items-center justify-center overflow-hidden p-3"
        >
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain transition duration-500 group-hover:scale-105"
          />
        </Link>

        {product.badge && (
          <span className="absolute left-2 top-2 rounded-md bg-orange-600 px-2 py-1 text-[9px] font-bold uppercase text-white">
            {product.badge}
          </span>
        )}

        {discount > 0 && (
          <span className="absolute bottom-2 left-2 rounded-md bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-700">
            {discount}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => dispatch(toggleWishlist(product))}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full border shadow-sm transition ${
            wished
              ? "border-orange-100 bg-orange-50 text-orange-600"
              : "border-slate-200 bg-white text-slate-500 hover:text-orange-600"
          }`}
        >
          <Heart size={16} fill={wished ? "currentColor" : "none"} />
        </button>

        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="absolute bottom-2 right-2 flex h-8 w-8 translate-y-2 items-center justify-center rounded-full bg-white text-slate-600 opacity-0 shadow transition group-hover:translate-y-0 group-hover:opacity-100"
        >
          <ArrowUpRight size={16} />
        </Link>
      </div>

      {/* PRODUCT DETAILS */}
      <div className="flex flex-1 flex-col p-3">

        {/* RATING */}
        <div className=" flex items-center gap-1">
          <Star size={13} fill="currentColor" className="text-amber-400" />
          <span className="text-[11px] font-bold text-slate-700">
            {product.rating}
          </span>
          <span className="text-[10px] text-slate-400">
            ({product.reviews} reviews)
          </span>
        </div>

        {/* PRODUCT NAME */}
        <Link
          to={productUrl}
          className=" line-clamp-2 min-h-[23px] text-[13px] font-bold leading-[18px] text-slate-900 hover:text-orange-600"
        >
          {product.name}
        </Link>

        {/* PRODUCT META */}
        <div className=" flex flex-wrap items-center gap-1 text-[10px] text-slate-500">
          <span>{product.material}</span>
          <span className="text-slate-300">•</span>
          <span>{product.size}</span>
        </div>

        {/* PRICE */}
        <div className=" flex items-baseline ">
          <strong className="text-lg font-black text-slate-900">
            ₹{Math.round(product.price).toLocaleString("en-IN")}
          </strong>

          {product.mrp > product.price && (
            <del className="text-[10px] text-slate-400">
              ₹{product.mrp.toLocaleString("en-IN")}
            </del>
          )}
        </div>

        {/* BULK PRICING */}
        <div className=" rounded-lg bg-orange-50  py-1.5">
          <div className="flex items-center gap-1.5 text-[10px] font-semibold text-orange-800">
            <Package size={12} />
            MOQ: {product.moq}
          </div>

          <p className="mt-0.5 text-[11px] text-orange-700">
            Bulk from{" "}
            <strong className="font-bold">₹{bulkPrice.toFixed(2)}</strong>
            /unit
          </p>
        </div>

        {/* STOCK STATUS */}
        <div className="mb-2 flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              product.stock ? "bg-emerald-500" : "bg-red-500"
            }`}
          />
          <span
            className={`text-[10px] font-bold ${
              product.stock ? "text-emerald-600" : "text-red-500"
            }`}
          >
            {product.stock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* ADD TO CART */}
        <button
          type="button"
          onClick={add}
          disabled={!product.stock}
          className={`mt-auto flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition ${
            product.stock
              ? "bg-slate-900 text-white hover:bg-orange-600 active:scale-[0.98]"
              : "cursor-not-allowed bg-slate-100 text-slate-400"
          }`}
        >
          <ShoppingCart size={15} />
          {product.stock ? "Add to Cart" : "Out of Stock"}
        </button>
      </div>
    </article>
  );
}
