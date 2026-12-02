
import React, { useMemo, useState } from "react";
import { useSearchParams, useParams, useNavigate } from "react-router-dom";
import {
  SlidersHorizontal,
  X,
  ChevronRight,
  ChevronDown,
  Package,
  RotateCcw,
  Search,
  ShoppingBag,
  ArrowUpDown,
} from "lucide-react";

import { products, categories } from "../data/products";
import ProductCard from "../components/ProductCard";

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const { slug } = useParams();
  const navigate = useNavigate();

  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState("popular");
  const [max, setMax] = useState(10000);

  const q = params.get("search") || "";
  const cat = slug || params.get("category") || "";

  const categoryName = categories.find((c) => c.id === cat)?.name;

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchesSearch =
        !q ||
        `${p.name} ${p.material} ${p.size}`
          .toLowerCase()
          .includes(q.toLowerCase());

      const matchesCategory = !cat || p.category === cat;
      const matchesPrice = Number(p.price || 0) <= max;

      return matchesSearch && matchesCategory && matchesPrice;
    });

    if (sort === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    if (sort === "rating") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [q, cat, max, sort]);

  const handleCategory = (categoryId) => {
    if (slug) {
      navigate(`/category/${categoryId}`);
    } else {
      const nextParams = new URLSearchParams(params);

      if (categoryId) {
        nextParams.set("category", categoryId);
      } else {
        nextParams.delete("category");
      }

      setParams(nextParams);
    }

    setFilterOpen(false);
  };

  const clearFilters = () => {
    setMax(10000);
    setSort("popular");

    if (slug) {
      navigate("/shop");
    } else {
      const nextParams = new URLSearchParams(params);
      nextParams.delete("category");
      setParams(nextParams);
    }
  };

  const activeFilters =
    Boolean(cat) || max < 10000 || Boolean(q);

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-4 sm:px-5 lg:px-7">
      <div className="mx-auto max-w-[1450px]">

        {/* Page Heading */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wider text-orange-600">
              PACKMATE STORE
              <ChevronRight size={12} />
              <span className="text-gray-400">SHOP</span>
            </div>

            <h1 className="text-[21px] font-bold text-gray-800">
              {categoryName || "All Packaging Materials"}
            </h1>

            <p className="mt-1 text-[11px] text-gray-500">
              {q
                ? `Search results for "${q}"`
                : "Explore quality packaging products for your business."}
            </p>
          </div>

          <button
            onClick={() => setFilterOpen(true)}
            className="flex h-9 items-center gap-2 border border-gray-300 bg-white px-4 text-[11px] font-semibold text-gray-700 hover:border-orange-400 lg:hidden"
          >
            <SlidersHorizontal size={15} />
            Filters
          </button>
        </div>

        {/* Search Info */}
        {q && (
          <div className="mb-3 flex items-center justify-between border border-orange-100 bg-orange-50 px-3 py-2">
            <div className="flex items-center gap-2 text-[11px] text-orange-700">
              <Search size={14} />
              Searching for: <strong>{q}</strong>
            </div>

            <button
              onClick={() => {
                const nextParams = new URLSearchParams(params);
                nextParams.delete("search");
                setParams(nextParams);
              }}
              className="text-[11px] font-semibold text-orange-700 hover:underline"
            >
              Clear Search
            </button>
          </div>
        )}

        <div className="flex items-start gap-4">

          {/* Desktop Sidebar */}
          <aside className="hidden w-[230px] shrink-0 border border-gray-200 bg-white lg:block">

            {/* Filter Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <h2 className="text-[13px] font-bold text-gray-800">
                Filters
              </h2>

              {activeFilters && (
                <button
                  onClick={clearFilters}
                  className="text-[10px] font-semibold text-orange-600 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Categories */}
            <div className="border-b border-gray-100 p-4">
              <h3 className="mb-3 text-[11px] font-bold text-gray-800">
                Categories
              </h3>

              <div className="space-y-1">
                <button
                  onClick={() => handleCategory("")}
                  className={`flex w-full items-center justify-between px-2 py-2 text-left text-[11px] transition ${
                    !cat
                      ? "bg-orange-50 font-bold text-orange-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  All Products
                  <ChevronRight size={13} />
                </button>

                {categories.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleCategory(c.id)}
                    className={`flex w-full items-center justify-between px-2 py-2 text-left text-[11px] transition ${
                      cat === c.id
                        ? "bg-orange-50 font-bold text-orange-600"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="text-[10px] text-gray-400">
                      {c.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[11px] font-bold text-gray-800">
                  Price Range
                </h3>
                <span className="text-[10px] text-gray-400">
                  INR
                </span>
              </div>

              <input
                type="range"
                min="100"
                max="10000"
                step="100"
                value={max}
                onChange={(e) => setMax(Number(e.target.value))}
                className="w-full cursor-pointer accent-[#F0783C]"
              />

              <div className="mt-2 flex items-center justify-between text-[10px] text-gray-500">
                <span>₹100</span>
                <span className="font-bold text-orange-600">
                  Up to ₹{max.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  onClick={() => setMax(1000)}
                  className={`border py-2 text-[10px] ${
                    max === 1000
                      ? "border-orange-400 bg-orange-50 text-orange-600"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  Under ₹1,000
                </button>

                <button
                  onClick={() => setMax(5000)}
                  className={`border py-2 text-[10px] ${
                    max === 5000
                      ? "border-orange-400 bg-orange-50 text-orange-600"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  Under ₹5,000
                </button>
              </div>
            </div>

            {/* Help Box */}
            <div className="m-3 border border-orange-100 bg-orange-50 p-3">
              <Package size={21} className="mb-2 text-orange-600" />
              <h3 className="text-[11px] font-bold text-gray-800">
                Need Bulk Packaging?
              </h3>
              <p className="mt-1 text-[10px] leading-4 text-gray-600">
                Get customized pricing for large orders.
              </p>

              <button
                onClick={() => navigate("/bulk-order")}
                className="mt-3 w-full bg-[#F0783C] py-2 text-[10px] font-semibold text-white hover:bg-[#e66a2e]"
              >
                Explore Bulk Orders
              </button>
            </div>
          </aside>

          {/* Products Section */}
          <main className="min-w-0 flex-1">

            {/* Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border border-gray-200 bg-white px-3 py-3 sm:px-4">
              <div>
                <p className="text-[12px] font-bold text-gray-800">
                  {filteredProducts.length} Products Found
                </p>
                <p className="mt-0.5 text-[10px] text-gray-500">
                  Browse our packaging collection
                </p>
              </div>

              <div className="flex items-center gap-2">
                <ArrowUpDown size={14} className="text-gray-500" />

                <span className="hidden text-[10px] text-gray-500 sm:inline">
                  Sort By:
                </span>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="h-9 border border-gray-200 bg-white px-2 text-[11px] text-gray-700 outline-none focus:border-orange-400"
                >
                  <option value="popular">Popular</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Active Category */}
            {cat && (
              <div className="mb-3 flex items-center gap-2">
                <span className="text-[10px] text-gray-500">
                  Active Category:
                </span>

                <span className="flex items-center gap-2 border border-orange-200 bg-orange-50 px-2 py-1 text-[10px] font-semibold text-orange-600">
                  {categoryName || cat}
                  <button onClick={() => handleCategory("")}>
                    <X size={12} />
                  </button>
                </span>
              </div>
            )}

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    product={product}
                    key={product.id}
                  />
                ))}
              </div>
            ) : (
              <div className="border border-gray-200 bg-white px-4 py-16 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center bg-gray-100 text-gray-400">
                  <ShoppingBag size={27} />
                </div>

                <h3 className="text-[15px] font-bold text-gray-800">
                  No Products Found
                </h3>

                <p className="mt-1 text-[11px] text-gray-500">
                  Try another search or change your filters.
                </p>

                <button
                  onClick={clearFilters}
                  className="mt-4 inline-flex items-center gap-2 bg-[#F0783C] px-5 py-2.5 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
                >
                  <RotateCcw size={13} />
                  Clear Filters
                </button>
              </div>
            )}
          </main>
        </div>

        {/* Mobile Filter Drawer */}
        {filterOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/40 lg:hidden"
            onClick={() => setFilterOpen(false)}
          >
            <div
              className="absolute right-0 top-0 flex h-full w-[85%] max-w-[340px] flex-col bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-4 py-4">
                <h2 className="text-[14px] font-bold text-gray-800">
                  Filters
                </h2>

                <button
                  onClick={() => setFilterOpen(false)}
                  className="p-1 text-gray-500 hover:bg-gray-100"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                  Categories
                </h3>

                <div className="space-y-1">
                  <button
                    onClick={() => handleCategory("")}
                    className={`flex w-full items-center justify-between px-2 py-3 text-left text-[12px] ${
                      !cat
                        ? "bg-orange-50 font-bold text-orange-600"
                        : "text-gray-600"
                    }`}
                  >
                    All Products
                    <ChevronRight size={14} />
                  </button>

                  {categories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => handleCategory(c.id)}
                      className={`flex w-full items-center justify-between px-2 py-3 text-left text-[12px] ${
                        cat === c.id
                          ? "bg-orange-50 font-bold text-orange-600"
                          : "text-gray-600"
                      }`}
                    >
                      {c.name}
                      <span className="text-gray-400">{c.count}</span>
                    </button>
                  ))}
                </div>

                <div className="mt-5 border-t border-gray-100 pt-5">
                  <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                    Maximum Price
                  </h3>

                  <input
                    type="range"
                    min="100"
                    max="10000"
                    step="100"
                    value={max}
                    onChange={(e) => setMax(Number(e.target.value))}
                    className="w-full accent-[#F0783C]"
                  />

                  <p className="mt-2 text-[11px] font-semibold text-orange-600">
                    Up to ₹{max.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="flex gap-2 border-t border-gray-200 p-4">
                <button
                  onClick={clearFilters}
                  className="flex-1 border border-gray-300 py-3 text-[11px] font-semibold text-gray-700"
                >
                  Clear All
                </button>

                <button
                  onClick={() => setFilterOpen(false)}
                  className="flex-1 bg-[#F0783C] py-3 text-[11px] font-semibold text-white"
                >
                  Show {filteredProducts.length} Products
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
