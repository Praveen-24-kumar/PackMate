
import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Package, ShoppingBag } from "lucide-react";

import { categories, products } from "../data/products";
import ProductCard from "../components/ProductCard";

export default function Category() {
  const { categoryId } = useParams();

  const category = useMemo(
    () => categories.find((item) => String(item.id) === String(categoryId)),
    [categoryId]
  );

  const categoryProducts = useMemo(
    () =>
      products.filter(
        (product) => String(product.category) === String(categoryId)
      ),
    [categoryId]
  );

  if (!category) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
        <Package size={48} className="text-slate-300" />
        <h2 className="mt-4 text-xl font-black text-slate-900">
          Category Not Found
        </h2>
        <Link
          to="/shop"
          className="mt-4 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-bold text-white"
        >
          Go to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-10">

        {/* Breadcrumb */}
        {/* <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-orange-600">
            Home
          </Link>
          <span>/</span>
          <Link to="/shop" className="hover:text-orange-600">
            Shop
          </Link>
          <span>/</span>
          <span className="font-bold text-slate-800">
            {category.name}
          </span>
        </div> */}

        {/* Category Header */}
        {/* <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-orange-50 text-4xl">
                {category.icon || "📦"}
              </div>

              <div>
                <p className="text-[10px] font-extrabold tracking-widest text-orange-600">
                  SHOP BY CATEGORY
                </p>
                <h1 className="mt-1 text-xl font-black text-slate-900 sm:text-2xl">
                  {category.name}
                </h1>
                <p className="mt-1 text-xs text-slate-500">
                  Explore all products in this category.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-4 py-3">
              <ShoppingBag size={18} className="text-orange-600" />
              <span className="text-sm font-bold text-slate-700">
                {categoryProducts.length} Products
              </span>
            </div>
          </div>
        </div> */}

        {/* Products */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-black text-slate-900">
            All {category.name} Products
          </h2>

          <Link
            to="/shop"
            className="flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
          >
            <ArrowLeft size={14} />
            All Categories
          </Link>
        </div>

        {categoryProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categoryProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-16 text-center">
            <Package size={42} className="mx-auto text-slate-300" />
            <h3 className="mt-3 text-base font-bold text-slate-800">
              No Products Found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              There are currently no products in this category.
            </p>
            <Link
              to="/shop"
              className="mt-5 inline-flex rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-700"
            >
              Explore All Products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
