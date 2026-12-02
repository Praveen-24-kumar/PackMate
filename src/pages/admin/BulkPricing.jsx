
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Layers,
  CheckCircle2,
  XCircle,
  IndianRupee,
  Package,
  Percent,
  Tag,
} from "lucide-react";

import { products as initialProducts } from "../../data/products";

const STORAGE_KEY = "packmate_bulk_pricing";
const ITEMS_PER_PAGE = 8;

const createId = () =>
  `BULK-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

export default function BulkPricing() {
  const [rules, setRules] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [viewRule, setViewRule] = useState(null);
  const [deleteRule, setDeleteRule] = useState(null);
  const [editingRule, setEditingRule] = useState(null);

  const [form, setForm] = useState({
    productId: "",
    minQty: "",
    maxQty: "",
    discount: "",
    status: "Active",
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));
  }, [rules]);

  const productList = initialProducts || [];

  const getProduct = (productId) =>
    productList.find(
      (product) => String(product.id) === String(productId)
    );

  const getProductName = (productId) =>
    getProduct(productId)?.name || "Unknown Product";

  const getBasePrice = (productId) =>
    Number(getProduct(productId)?.price || 0);

  const getBulkPrice = (productId, discount) => {
    const basePrice = getBasePrice(productId);
    return basePrice - (basePrice * Number(discount || 0)) / 100;
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN", {
      maximumFractionDigits: 2,
    });

  const activeRules = rules.filter(
    (rule) => rule.status === "Active"
  ).length;

  const inactiveRules = rules.filter(
    (rule) => rule.status === "Inactive"
  ).length;

  const filteredRules = useMemo(() => {
    const searchValue = search.toLowerCase().trim();

    return rules.filter((rule) => {
      const productName = getProductName(rule.productId).toLowerCase();

      const matchesSearch =
        productName.includes(searchValue) ||
        String(rule.id).toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || rule.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [rules, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRules.length / ITEMS_PER_PAGE)
  );

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const currentRules = filteredRules.slice(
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

  const resetForm = () => {
    setForm({
      productId: "",
      minQty: "",
      maxQty: "",
      discount: "",
      status: "Active",
    });
    setEditingRule(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalOpen(true);
  };

  const openEditModal = (rule) => {
    setEditingRule(rule);
    setForm({
      productId: String(rule.productId),
      minQty: String(rule.minQty),
      maxQty: String(rule.maxQty),
      discount: String(rule.discount),
      status: rule.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const product = getProduct(form.productId);

    if (!product) {
      alert("Please select a valid product.");
      return;
    }

    const minQty = Number(form.minQty);
    const maxQty = Number(form.maxQty);
    const discount = Number(form.discount);

    if (
      !Number.isInteger(minQty) ||
      !Number.isInteger(maxQty) ||
      minQty < 1 ||
      maxQty < minQty
    ) {
      alert("Please enter a valid quantity range.");
      return;
    }

    if (!Number.isFinite(discount) || discount <= 0 || discount > 100) {
      alert("Discount must be greater than 0 and at most 100%.");
      return;
    }

    const duplicate = rules.some(
      (rule) =>
        String(rule.productId) === String(form.productId) &&
        Number(rule.minQty) === minQty &&
        rule.id !== editingRule?.id
    );

    if (duplicate) {
      alert("A rule for this product and minimum quantity already exists.");
      return;
    }

    const ruleData = {
      id: editingRule?.id || createId(),
      productId: product.id,
      minQty,
      maxQty,
      discount,
      status: form.status,
    };

    if (editingRule) {
      setRules((previous) =>
        previous.map((rule) =>
          rule.id === editingRule.id ? ruleData : rule
        )
      );
    } else {
      setRules((previous) => [ruleData, ...previous]);
    }

    setModalOpen(false);
    resetForm();
    setCurrentPage(1);
  };

  const handleDelete = () => {
    if (!deleteRule) return;

    setRules((previous) =>
      previous.filter((rule) => rule.id !== deleteRule.id)
    );

    setDeleteRule(null);
    setCurrentPage(1);
  };

  const handleExport = () => {
    const headers = [
      "Rule ID",
      "Product",
      "Minimum Quantity",
      "Maximum Quantity",
      "Base Price",
      "Discount",
      "Bulk Price",
      "Status",
    ];

    const rows = filteredRules.map((rule) => [
      rule.id,
      getProductName(rule.productId),
      rule.minQty,
      rule.maxQty,
      getBasePrice(rule.productId),
      `${rule.discount}%`,
      getBulkPrice(rule.productId, rule.discount).toFixed(2),
      rule.status,
    ]);

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "packmate-bulk-pricing.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  const StatusBadge = ({ status }) => (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] font-bold ${
        status === "Active"
          ? "bg-[#DDF7F2] text-[#159B83]"
          : "bg-[#FFE5E5] text-[#DF4545]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "Active" ? "bg-[#20B99A]" : "bg-[#EF5350]"
        }`}
      />
      {status}
    </span>
  );

  const ActionButton = ({ onClick, title, color, children }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`grid h-[30px] w-[30px] place-items-center rounded-md transition ${color}`}
    >
      {children}
    </button>
  );

  const StatCard = ({ title, value, icon: Icon, color, bg, subtitle }) => (
    <div className="rounded-xl border border-[#DCE1E8] bg-white px-3 py-3 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {title}
          </p>
          <h3 className="mt-1 text-[20px] font-extrabold leading-none text-slate-800 dark:text-white">
            {value}
          </h3>
          <p className="mt-1 text-[9px] text-slate-400">{subtitle}</p>
        </div>

        <div className={`grid h-9 w-9 place-items-center rounded-lg ${bg} ${color}`}>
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
          <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[1.5px] text-orange-600">
            <Layers size={13} />
            Pricing Management
          </div>

          <h1 className="text-[22px] font-extrabold tracking-tight text-slate-800 dark:text-white">
            Bulk Pricing
          </h1>

          <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
            Manage quantity-based discounts and product pricing rules.
          </p>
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

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F0783C] px-4 text-[11px] font-bold text-white shadow-sm transition hover:bg-[#E5662D]"
          >
            <Plus size={15} />
            Add Bulk Rule
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          title="Total Rules"
          value={rules.length}
          icon={Layers}
          color="text-blue-600"
          bg="bg-blue-50"
          subtitle="All pricing rules"
        />

        <StatCard
          title="Active Rules"
          value={activeRules}
          icon={CheckCircle2}
          color="text-emerald-600"
          bg="bg-emerald-50"
          subtitle="Currently applicable"
        />

        <StatCard
          title="Inactive Rules"
          value={inactiveRules}
          icon={XCircle}
          color="text-red-600"
          bg="bg-red-50"
          subtitle="Currently disabled"
        />
      </div>

      {/* TABLE CARD */}
      <div className="overflow-hidden rounded-xl border border-[#DCE1E8] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        {/* TOOLBAR */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#DCE1E8] p-3 sm:flex-row sm:items-center dark:border-slate-700">
          <div>
            <h2 className="text-[14px] font-bold text-slate-800 dark:text-white">
              All Bulk Pricing Rules
            </h2>
            <p className="mt-0.5 text-[10px] text-slate-400">
              Total {rules.length} pricing rules
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-9 items-center gap-2 rounded-lg border border-[#DCE1E8] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-800">
              <Search size={14} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search product or rule..."
                className="w-full min-w-0 bg-transparent text-[11px] text-slate-700 outline-none placeholder:text-slate-400 sm:w-44 dark:text-white"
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

            <div className="flex h-9 items-center gap-2 rounded-lg border border-[#DCE1E8] bg-white px-2.5 dark:border-slate-700 dark:bg-slate-800">
              <Filter size={13} className="text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-[11px] font-semibold text-slate-600 outline-none dark:text-slate-200"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead>
              <tr className="bg-[#EDF0F3] text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <th className="border border-[#DCE1E8] px-4 py-3">Product</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Quantity Range</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Base Price</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Discount</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Bulk Price</th>
                <th className="border border-[#DCE1E8] px-3 py-3">Status</th>
                <th className="border border-[#DCE1E8] px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {currentRules.map((rule) => {
                const product = getProduct(rule.productId);

                return (
                  <tr
                    key={rule.id}
                    className="h-[58px] transition hover:bg-[#F0F5FA] dark:hover:bg-slate-800/70"
                  >
                    <td className="border border-[#DCE1E8] px-4 py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-[#E5E9EF] bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-800">
                          {product?.image || product?.imageUrl ? (
                            <img
                              src={product.image || product.imageUrl}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package size={17} className="text-slate-400" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[200px] truncate text-[12px] font-bold text-slate-700 dark:text-slate-100">
                            {getProductName(rule.productId)}
                          </p>
                          <p className="mt-0.5 text-[9px] font-medium uppercase text-slate-400">
                            {rule.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200">
                        {rule.minQty} - {rule.maxQty}
                      </span>
                      <span className="ml-1 text-[9px] text-slate-400">
                        units
                      </span>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <span className="flex items-center text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        <IndianRupee size={11} />
                        {formatPrice(getBasePrice(rule.productId))}
                      </span>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF3D8] px-2 py-1 text-[10px] font-bold text-[#C58A17]">
                        <Percent size={10} />
                        {rule.discount}%
                      </span>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <span className="flex items-center text-[11px] font-extrabold text-emerald-600">
                        <IndianRupee size={11} />
                        {formatPrice(
                          getBulkPrice(rule.productId, rule.discount)
                        )}
                      </span>
                    </td>

                    <td className="border border-[#DCE1E8] px-3 py-2.5">
                      <StatusBadge status={rule.status} />
                    </td>

                    <td className="border border-[#DCE1E8] px-4 py-2.5">
                      <div className="flex items-center justify-center gap-1.5">
                        <ActionButton
                          title="View Rule"
                          onClick={() => setViewRule(rule)}
                          color="bg-[#E5F5FC] text-[#2499C5] hover:bg-[#CDECF8] dark:bg-blue-500/10 dark:text-blue-400"
                        >
                          <Eye size={14} />
                        </ActionButton>

                        <ActionButton
                          title="Edit Rule"
                          onClick={() => openEditModal(rule)}
                          color="bg-[#FFF1E8] text-[#E87935] hover:bg-[#FFE2D1] dark:bg-orange-500/10 dark:text-orange-400"
                        >
                          <Edit size={14} />
                        </ActionButton>

                        <ActionButton
                          title="Delete Rule"
                          onClick={() => setDeleteRule(rule)}
                          color="bg-[#FDECEC] text-[#E45151] hover:bg-[#FBD7D7] dark:bg-red-500/10 dark:text-red-400"
                        >
                          <Trash2 size={14} />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {currentRules.length === 0 && (
                <tr>
                  <td colSpan="7" className="border border-[#DCE1E8] px-5 py-14 text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-slate-100 dark:bg-slate-800">
                      <Layers size={23} className="text-slate-400" />
                    </div>

                    <h3 className="text-[13px] font-bold text-slate-700 dark:text-white">
                      No Bulk Pricing Rules Found
                    </h3>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Add a new rule or change your search filters.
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
              {filteredRules.length === 0 ? 0 : startIndex + 1}
              {" - "}
              {Math.min(startIndex + ITEMS_PER_PAGE, filteredRules.length)}
            </span>{" "}
            of{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {filteredRules.length}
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

      {/* ADD / EDIT MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => {
            setModalOpen(false);
            resetForm();
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-[#DCE1E8] p-4 dark:border-slate-700">
              <div>
                <h3 className="text-[14px] font-bold text-slate-800 dark:text-white">
                  {editingRule ? "Edit Bulk Pricing Rule" : "Add Bulk Pricing Rule"}
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Set quantity limits and discount for a product.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setModalOpen(false);
                  resetForm();
                }}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 p-4">
              <div>
                <label className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Select Product <span className="text-red-500">*</span>
                </label>

                <select
                  required
                  value={form.productId}
                  onChange={(e) =>
                    setForm({ ...form, productId: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[#DCE1E8] bg-white px-3 text-[11px] outline-none focus:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">Choose a product</option>
                  {productList.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              {form.productId && (
                <div className="rounded-lg border border-orange-100 bg-orange-50 px-3 py-2.5 dark:border-orange-500/20 dark:bg-orange-500/10">
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    Product Base Price
                  </p>
                  <p className="mt-1 flex items-center text-[15px] font-extrabold text-orange-600">
                    <IndianRupee size={14} />
                    {formatPrice(getBasePrice(form.productId))}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Minimum Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.minQty}
                    onChange={(e) =>
                      setForm({ ...form, minQty: e.target.value })
                    }
                    placeholder="e.g. 10"
                    className="h-10 w-full rounded-lg border border-[#DCE1E8] bg-white px-3 text-[11px] outline-none focus:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                    Maximum Quantity *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={form.maxQty}
                    onChange={(e) =>
                      setForm({ ...form, maxQty: e.target.value })
                    }
                    placeholder="e.g. 50"
                    className="h-10 w-full rounded-lg border border-[#DCE1E8] bg-white px-3 text-[11px] outline-none focus:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Discount Percentage *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0.01"
                    max="100"
                    step="0.01"
                    required
                    value={form.discount}
                    onChange={(e) =>
                      setForm({ ...form, discount: e.target.value })
                    }
                    placeholder="e.g. 10"
                    className="h-10 w-full rounded-lg border border-[#DCE1E8] bg-white px-3 pr-9 text-[11px] outline-none focus:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <Percent
                    size={15}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                </div>
              </div>

              {form.productId && Number(form.discount) > 0 && (
                <div className="rounded-lg border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                  <p className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Calculated Bulk Price
                  </p>
                  <p className="mt-1 flex items-center text-[18px] font-extrabold text-emerald-700 dark:text-emerald-400">
                    <IndianRupee size={16} />
                    {formatPrice(
                      getBulkPrice(form.productId, form.discount)
                    )}
                    <span className="ml-2 text-[10px] font-semibold">
                      per unit
                    </span>
                  </p>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Rule Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[#DCE1E8] bg-white px-3 text-[11px] outline-none focus:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#DCE1E8] pt-4 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    resetForm();
                  }}
                  className="rounded-lg border border-[#DCE1E8] px-4 py-2.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#F0783C] px-4 py-2.5 text-[11px] font-bold text-white hover:bg-[#E5662D]"
                >
                  {editingRule ? "Update Rule" : "Save Rule"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {viewRule && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setViewRule(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-[#DCE1E8] p-4 dark:border-slate-700">
              <div>
                <h3 className="text-[14px] font-bold text-slate-800 dark:text-white">
                  Bulk Pricing Details
                </h3>
                <p className="mt-0.5 text-[10px] text-slate-400">
                  Rule ID: {viewRule.id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewRule(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-3 p-4">
              <div className="rounded-lg border border-[#E5E9EF] bg-[#F8FAFC] p-3 dark:border-slate-700 dark:bg-slate-800">
                <p className="text-[10px] font-semibold text-slate-400">
                  Product
                </p>
                <p className="mt-1 text-[13px] font-bold text-slate-800 dark:text-white">
                  {getProductName(viewRule.productId)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  ["Minimum Quantity", `${viewRule.minQty} units`],
                  ["Maximum Quantity", `${viewRule.maxQty} units`],
                  ["Base Price", `₹${formatPrice(getBasePrice(viewRule.productId))}`],
                  ["Discount", `${viewRule.discount}%`],
                  ["Bulk Price", `₹${formatPrice(getBulkPrice(viewRule.productId, viewRule.discount))}`],
                  ["Status", viewRule.status],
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
            </div>

            <div className="flex justify-end border-t border-[#DCE1E8] p-3.5 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setViewRule(null)}
                className="rounded-lg bg-[#F0783C] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#E5662D]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}
      {deleteRule && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setDeleteRule(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-[#E5E9EF] bg-white p-5 text-center shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10">
              <Trash2 size={21} />
            </div>

            <h3 className="mt-3 text-[14px] font-bold text-slate-800 dark:text-white">
              Delete Pricing Rule?
            </h3>

            <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
              Are you sure you want to delete the bulk pricing rule for{" "}
              <strong className="text-slate-800 dark:text-white">
                {getProductName(deleteRule.productId)}
              </strong>
              ?
            </p>

            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteRule(null)}
                className="flex-1 rounded-lg border border-[#DCE1E8] px-4 py-2.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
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
