
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Package,
  Plus,
  Eye,
  Trash2,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  ShoppingBag,
  Boxes,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";

import { products as initialProducts } from "../../data/products";

const ITEMS_PER_PAGE = 8;
const STORAGE_KEY = "packmate_products";

export default function AdminProducts() {
  const [productList, setProductList] = useState(() => {
    try {
      const savedProducts = localStorage.getItem(STORAGE_KEY);

      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts);
        if (Array.isArray(parsedProducts)) return parsedProducts;
      }

      return initialProducts || [];
    } catch (error) {
      console.error("Product loading error:", error);
      return initialProducts || [];
    }
  });

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(productList));
  }, [productList]);

  const getStockStatus = (stock) => {
    const quantity = Number(stock) || 0;
    if (quantity <= 0) return "Out of Stock";
    if (quantity <= 20) return "Low Stock";
    return "Active";
  };

  const getProductImage = (product) =>
    product.image ||
    product.imageUrl ||
    product.thumbnail ||
    product.images?.[0] ||
    "";

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const categories = useMemo(
    () => [
      "All",
      ...new Set(
        productList.map((product) => product.category).filter(Boolean)
      ),
    ],
    [productList]
  );

  const filteredProducts = useMemo(() => {
    return productList.filter((product) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        String(product.name || "").toLowerCase().includes(searchValue) ||
        String(product.id || "").toLowerCase().includes(searchValue) ||
        String(product.category || "").toLowerCase().includes(searchValue);

      const matchesCategory =
        categoryFilter === "All" || product.category === categoryFilter;

      const matchesStatus =
        statusFilter === "All" ||
        getStockStatus(product.stock) === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [productList, search, categoryFilter, statusFilter]);

  const totalProducts = productList.length;
  const activeProducts = productList.filter(
    (product) => getStockStatus(product.stock) === "Active"
  ).length;
  const lowStockProducts = productList.filter(
    (product) => getStockStatus(product.stock) === "Low Stock"
  ).length;
  const outOfStockProducts = productList.filter(
    (product) => getStockStatus(product.stock) === "Out of Stock"
  ).length;
  const totalStock = productList.reduce(
    (total, product) => total + (Number(product.stock) || 0),
    0
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentProducts = filteredProducts.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const pageNumbers = Array.from(
    { length: totalPages },
    (_, index) => index + 1
  ).slice(
    Math.max(0, Math.min(currentPage - 2, totalPages - 3)),
    Math.max(3, Math.min(currentPage + 1, totalPages))
  );

  const handleDeleteProduct = () => {
    if (!deleteProduct) return;

    setProductList((previous) =>
      previous.filter((product) => product.id !== deleteProduct.id)
    );

    setDeleteProduct(null);
    setCurrentPage(1);
  };

  const handleExport = () => {
    const headers = [
      "Product ID",
      "Product Name",
      "Category",
      "MOQ",
      "Price",
      "Stock",
      "Status",
    ];

    const rows = filteredProducts.map((product) => [
      product.id,
      product.name,
      product.category,
      product.moq,
      product.price,
      product.stock,
      getStockStatus(product.stock),
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "packmate-products.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const StatusBadge = ({ stock }) => {
    const status = getStockStatus(stock);

    const styles = {
      Active: "bg-[#DDF7F2] text-[#159B83]",
      "Low Stock": "bg-[#FFF3D8] text-[#C58A17]",
      "Out of Stock": "bg-[#FFE5E5] text-[#DF4545]",
    };

    const dotStyles = {
      Active: "bg-[#20B99A]",
      "Low Stock": "bg-[#E9AD36]",
      "Out of Stock": "bg-[#EF5350]",
    };

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-bold whitespace-nowrap ${styles[status]}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${dotStyles[status]}`} />
        {status}
      </span>
    );
  };

  const ActionButton = ({ onClick, title, color, children }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`grid h-[30px] w-[30px] place-items-center rounded-md transition-all duration-200 ${color}`}
    >
      {children}
    </button>
  );

  const StatCard = ({ title, value, icon: Icon, color, bg, subtitle }) => (
    <div className="rounded-xl border border-[#DCE1E8] bg-white px-3 py-3 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h3 className="mt-1 text-[20px] font-extrabold leading-none text-slate-800 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-[9px] text-slate-400">{subtitle}</p>
        </div>

        <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${bg} ${color}`}>
          <Icon size={17} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4 pb-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          {/* <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1.5px] text-orange-600">
            <ShoppingBag size={13} />
            Catalog Management
          </div> */}

          <h1 className="text-[22px] font-extrabold tracking-tight text-slate-800 dark:text-white">
            Products
          </h1>

          {/* <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
            Manage your products, pricing and inventory.
          </p> */}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#DCE1E8] bg-white px-3.5 text-[11px] font-bold text-slate-600 transition hover:border-orange-300 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <Download size={14} />
            Export CSV
          </button>

          <Link
            to="/admin/products/add"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F0783C] px-4 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#E5662D]"
          >
            <Plus size={15} />
            Add Product
          </Link>
        </div>
      </div>

      {/* COMPACT STAT CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={totalProducts}
          icon={Package}
          color="text-blue-600"
          bg="bg-blue-50"
          subtitle="Products in catalog"
        />

        <StatCard
          title="Active Products"
          value={activeProducts}
          icon={CheckCircle2}
          color="text-emerald-600"
          bg="bg-emerald-50"
          subtitle="Available products"
        />

        <StatCard
          title="Low Stock"
          value={lowStockProducts}
          icon={AlertTriangle}
          color="text-amber-600"
          bg="bg-amber-50"
          subtitle="Need restocking"
        />

        <StatCard
          title="Out of Stock"
          value={outOfStockProducts}
          icon={Boxes}
          color="text-red-600"
          bg="bg-red-50"
          subtitle="Currently unavailable"
        />
      </div>

      {/* COMPACT INVENTORY SUMMARY CARD */}
      {/* <div className="flex flex-col justify-between gap-3 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-amber-50 px-4 py-3 sm:flex-row sm:items-center dark:border-orange-500/20 dark:from-orange-500/10 dark:to-amber-500/10">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-lg bg-white text-orange-600 shadow-sm dark:bg-slate-800">
            <Package size={18} />
          </div>

          <div>
            <p className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
              Total Inventory
            </p>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Combined stock quantity across all products
            </p>
          </div>
        </div>

        <div className="flex items-baseline gap-2 sm:justify-end">
          <span className="text-[23px] font-extrabold leading-none text-orange-600">
            {totalStock.toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            Units Available
          </span>
        </div>
      </div> */}

      {/* PRODUCT TABLE CARD */}
      <div className="overflow-hidden rounded-xl border border-[#DCE1E8] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {/* TABLE TOOLBAR */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#DCE1E8] p-3 sm:flex-row sm:items-center dark:border-slate-700">
          <div>
            <h2 className="text-[14px] font-bold text-slate-800 dark:text-white">
              All Products
            </h2>
            <p className="mt-0.5 text-[10px] text-slate-400">
              Total {productList.length} products
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* SEARCH */}
            <div className="flex h-9 items-center gap-2 rounded-lg border border-[#DCE1E8] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-800">
              <Search size={14} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search products..."
                className="w-full min-w-0 bg-transparent text-[11px] text-slate-700 outline-none placeholder:text-slate-400 sm:w-36 dark:text-white"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                  }}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* CATEGORY FILTER */}
            <div className="flex h-9 items-center gap-2 rounded-lg border border-[#DCE1E8] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-800">
              <Filter size={13} className="text-slate-400" />
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="max-w-[135px] bg-transparent text-[11px] font-semibold text-slate-600 outline-none dark:text-slate-200"
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category === "All" ? "All Categories" : category}
                  </option>
                ))}
              </select>
            </div>

            {/* STATUS FILTER */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 rounded-lg border border-[#DCE1E8] bg-white px-2.5 text-[11px] font-semibold text-slate-600 outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] border-collapse text-left">
            <thead>
              <tr className="bg-[#EDF0F3] text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <th className="border border-[#DCE1E8] px-4 py-3">Product</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Category</th>
                <th className="border border-[#DCE1E8] px-3 py-3">MOQ</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Price</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Stock</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Status</th>
                <th className="border border-[#DCE1E8] px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentProducts.map((product) => {
                const image = getProductImage(product);

                return (
                  <tr
                    key={product.id}
                    className="h-[58px] transition hover:bg-[#F0F5FA] dark:hover:bg-slate-800/70"
                  >
                    <td className="border border-[#DCE1E8] px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#E5E9EF] bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800">
                          {image ? (
                            <img
                              src={image}
                              alt={product.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <Package size={17} className="text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[210px] truncate text-[12px] font-bold text-slate-700 dark:text-slate-100">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-[9px] font-medium uppercase text-slate-400">
                            SKU: {String(product.id).toUpperCase()}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <span className="inline-flex rounded-md bg-[#F0F2F5] px-2 py-1 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {product.category || "Uncategorized"}
                      </span>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      {product.moq ?? "-"}
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <div className="flex items-center text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        <IndianRupee size={11} />
                        {formatPrice(product.price)}
                      </div>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <span
                        className={`text-[11px] font-bold ${
                          Number(product.stock) <= 0
                            ? "text-red-600"
                            : Number(product.stock) <= 20
                              ? "text-amber-600"
                              : "text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        {product.stock ?? 0}
                      </span>
                      <span className="ml-1 text-[9px] text-slate-400">
                        units
                      </span>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <StatusBadge stock={product.stock} />
                    </td>

                    <td className="border border-[#DCE1E8] px-4 py-2.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <ActionButton
                          title="View Product"
                          onClick={() => setSelectedProduct(product)}
                          color="bg-[#E5F5FC] text-[#2499C5] hover:bg-[#CDECF8] dark:bg-blue-500/10 dark:text-blue-400"
                        >
                          <Eye size={14} />
                        </ActionButton>

                        <ActionButton
                          title="Delete Product"
                          onClick={() => setDeleteProduct(product)}
                          color="bg-[#FDECEC] text-[#E45151] hover:bg-[#FBD7D7] dark:bg-red-500/10 dark:text-red-400"
                        >
                          <Trash2 size={14} />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {currentProducts.length === 0 && (
                <tr>
                  <td colSpan="7" className="border border-[#DCE1E8] px-5 py-14 text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800">
                      <Package size={23} className="text-slate-400" />
                    </div>

                    <h3 className="text-[13px] font-bold text-slate-700 dark:text-white">
                      No Products Found
                    </h3>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Try changing your search or filters.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-3 text-[11px] font-bold text-orange-600 hover:underline"
                    >
                      Clear Filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-[#DCE1E8] px-4 py-3 sm:flex-row sm:items-center dark:border-slate-700">
          <p className="text-[10px] text-slate-400">
            Showing{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {filteredProducts.length === 0 ? 0 : startIndex + 1}
              {" - "}
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredProducts.length)}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {filteredProducts.length}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="grid h-7 w-7 place-items-center rounded-md border border-[#DCE1E8] text-slate-500 transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronLeft size={14} />
            </button>

            {pageNumbers.map((page) => (
              <button
                type="button"
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`h-7 min-w-7 rounded-md px-2 text-[10px] font-bold transition ${
                  currentPage === page
                    ? "bg-[#F0783C] text-white"
                    : "border border-[#DCE1E8] text-slate-500 hover:border-orange-300 hover:text-orange-600 dark:border-slate-700"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              className="grid h-7 w-7 place-items-center rounded-md border border-[#DCE1E8] text-slate-500 transition hover:border-orange-300 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW PRODUCT MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-[#DCE1E8] p-4 dark:border-slate-700">
              <div>
                <h3 className="text-[14px] font-bold text-slate-800 dark:text-white">
                  Product Details
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Product information and inventory
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#DCE1E8] bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                  {getProductImage(selectedProduct) ? (
                    <img
                      src={getProductImage(selectedProduct)}
                      alt={selectedProduct.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package size={25} className="text-slate-400" />
                  )}
                </div>

                <div>
                  <h4 className="text-[13px] font-bold text-slate-800 dark:text-white">
                    {selectedProduct.name}
                  </h4>
                  <p className="mt-1 text-[10px] uppercase text-slate-400">
                    SKU: {String(selectedProduct.id).toUpperCase()}
                  </p>
                  <div className="mt-2">
                    <StatusBadge stock={selectedProduct.stock} />
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                {[
                  ["Category", selectedProduct.category || "-"],
                  ["Minimum Order", selectedProduct.moq ?? "-"],
                  ["Price", `₹${formatPrice(selectedProduct.price)}`],
                  ["Available Stock", selectedProduct.stock ?? 0],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-lg border border-[#E5E9EF] bg-[#F8FAFC] p-3 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <p className="text-[10px] font-semibold text-slate-400">
                      {label}
                    </p>
                    <p className="mt-1 text-[12px] font-bold text-slate-800 dark:text-white">
                      {value}
                    </p>
                  </div>
                ))}
              </div>

              {selectedProduct.description && (
                <div className="mt-4">
                  <p className="text-[10px] font-bold uppercase text-slate-400">
                    Description
                  </p>
                  <p className="mt-1.5 text-[11px] leading-5 text-slate-600 dark:text-slate-300">
                    {selectedProduct.description}
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-[#DCE1E8] p-3.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg bg-[#F0783C] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#E5662D]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteProduct && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setDeleteProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-[#E5E9EF] bg-white p-5 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10">
              <Trash2 size={21} />
            </div>

            <h3 className="mt-3 text-[14px] font-bold text-slate-800 dark:text-white">
              Delete Product?
            </h3>

            <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800 dark:text-white">
                {deleteProduct.name}
              </strong>
              ?
            </p>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteProduct(null)}
                className="flex-1 rounded-lg border border-[#DCE1E8] px-4 py-2.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteProduct}
                className="flex-1 rounded-lg bg-red-500 px-4 py-2.5 text-[11px] font-bold text-white hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
