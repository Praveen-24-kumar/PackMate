
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  FolderTree,
  Plus,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  ShoppingBag,
  Save,
  ArrowUpDown,
  RefreshCw,
} from "lucide-react";

import { categories as initialCategories } from "../../data/products";

const STORAGE_KEY = "packmate_categories";
const ITEMS_PER_PAGE = 8;

export default function AdminCategories() {
  const [categoryList, setCategoryList] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialCategories || [];
    } catch {
      return initialCategories || [];
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editCategory, setEditCategory] = useState(null);
  const [deleteCategory, setDeleteCategory] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    icon: "",
    description: "",
    image: "",
    status: "Active",
  });

  // SAVE TO LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(categoryList)
    );
  }, [categoryList]);

  // HELPERS
  const getCategoryStatus = (category) =>
    category.status || "Active";

  const getCategoryImage = (category) =>
    category.image ||
    category.imageUrl ||
    category.thumbnail ||
    "";

  // FILTER
  const filteredCategories = useMemo(() => {
    return categoryList.filter((category) => {
      const searchValue = search.toLowerCase().trim();

      const matchesSearch =
        String(category.name || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(category.id || "")
          .toLowerCase()
          .includes(searchValue) ||
        String(category.description || "")
          .toLowerCase()
          .includes(searchValue);

      const matchesStatus =
        statusFilter === "All" ||
        getCategoryStatus(category) === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [categoryList, search, statusFilter]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredCategories.length / ITEMS_PER_PAGE)
  );

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;

  const currentCategories = filteredCategories.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const firstEntry =
    filteredCategories.length === 0 ? 0 : startIndex + 1;

  const lastEntry = Math.min(
    startIndex + ITEMS_PER_PAGE,
    filteredCategories.length
  );

  // EDIT MODAL
  const openEditModal = (category) => {
    setEditCategory(category);

    setEditForm({
      name: category.name || "",
      icon: category.icon || "📦",
      description: category.description || "",
      image: getCategoryImage(category),
      status: getCategoryStatus(category),
    });
  };

  // UPDATE CATEGORY
  const handleEditCategory = (e) => {
    e.preventDefault();

    if (!editForm.name.trim() || !editCategory) return;

    const updatedCategory = {
      ...editCategory,
      name: editForm.name.trim(),
      icon: editForm.icon.trim() || "📦",
      description: editForm.description.trim(),
      image: editForm.image.trim(),
      status: editForm.status,
    };

    setCategoryList((previous) =>
      previous.map((category) =>
        category.id === editCategory.id
          ? updatedCategory
          : category
      )
    );

    setSelectedCategory((previous) =>
      previous?.id === editCategory.id
        ? updatedCategory
        : previous
    );

    setEditCategory(null);
  };

  // DELETE CATEGORY
  const handleDeleteCategory = () => {
    if (!deleteCategory) return;

    setCategoryList((previous) =>
      previous.filter(
        (category) => category.id !== deleteCategory.id
      )
    );

    setSelectedCategory((previous) =>
      previous?.id === deleteCategory.id ? null : previous
    );

    setDeleteCategory(null);
    setCurrentPage(1);
  };

  // EXPORT CSV
  const handleExport = () => {
    const headers = [
      "Category ID",
      "Category Name",
      "Description",
      "Products",
      "Status",
    ];

    const rows = filteredCategories.map((category) => [
      category.id,
      category.name,
      category.description || "",
      category.count ?? 0,
      getCategoryStatus(category),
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
    link.download = "packmate-categories.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  // RESET FILTERS
  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  // STATUS BADGE
  const StatusBadge = ({ status }) => {
    const active = status === "Active";

    return (
      <span
        className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
          active
            ? "bg-cyan-50 text-cyan-700"
            : "bg-red-50 text-red-600"
        }`}
      >
        <span
          className={`h-1.5 w-1.5 rounded-full ${
            active ? "bg-cyan-500" : "bg-red-500"
          }`}
        />
        {status}
      </span>
    );
  };

  // ACTION BUTTON
  const ActionButton = ({
    onClick,
    title,
    color,
    children,
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`grid h-8 w-8 place-items-center rounded-full transition ${color}`}
    >
      {children}
    </button>
  );

  // MODAL
  const Modal = ({ children, onClose, size = "max-w-lg" }) => (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${size} overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900`}
      >
        {children}
      </div>
    </div>
  );

  // TABLE HEADER CELL
  const Th = ({ children, className = "" }) => (
    <th
      className={`whitespace-nowrap border-b border-r border-[#dce1e8] px-3 py-3 text-left text-[12px] font-semibold text-slate-700 last:border-r-0 dark:border-slate-700 dark:text-slate-200 ${className}`}
    >
      {children}
    </th>
  );

  // TABLE DATA CELL
  const Td = ({ children, className = "" }) => (
    <td
      className={`border-b border-r border-[#e4e8ed] px-3 py-2.5 text-[13px] text-slate-600 last:border-r-0 dark:border-slate-800 dark:text-slate-300 ${className}`}
    >
      {children}
    </td>
  );

  return (
    <div className="space-y-5 pb-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          {/* <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-orange-600">
            <ShoppingBag size={14} />
            Catalog Management
          </div> */}

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Categories
          </h1>

          <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
            Manage and organize your product categories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExport}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 text-[12px] font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download size={15} />
            Export CSV
          </button>

          <Link
            to="/admin/categories/add"
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-orange-600 px-4 text-[12px] font-semibold text-white transition hover:bg-orange-700"
          >
            <Plus size={16} />
            Add Category
          </Link>
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="overflow-hidden rounded-xl border border-[#dce1e8] bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">

        {/* TOOLBAR */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#dce1e8] p-4 sm:flex-row sm:items-center dark:border-slate-700">
          <div>
            <h2 className="text-[15px] font-bold text-slate-800 dark:text-white">
              Category List
            </h2>

            <p className="mt-1 text-[12px] text-slate-500 dark:text-slate-400">
              Total {filteredCategories.length} categories found
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">

            {/* SEARCH */}
            <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 focus-within:border-orange-500 dark:border-slate-700 dark:bg-slate-800">
              <Search size={15} className="shrink-0 text-slate-400" />

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search category..."
                className="w-full min-w-0 bg-transparent text-[12px] text-slate-700 outline-none placeholder:text-slate-400 sm:w-44 dark:text-white"
              />

              {search && (
                <button
                  onClick={() => {
                    setSearch("");
                    setCurrentPage(1);
                  }}
                  className="text-slate-400 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* STATUS FILTER */}
            <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800">
              <Filter size={14} className="text-slate-400" />

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent text-[12px] font-medium text-slate-700 outline-none dark:text-slate-200"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* RESET */}
            <button
              onClick={resetFilters}
              title="Reset filters"
              className="grid h-9 w-9 place-items-center rounded-lg border border-slate-300 bg-white text-slate-500 transition hover:border-orange-400 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-800"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">

            <thead>
              <tr className="h-[44px] bg-[#edf0f3] dark:bg-slate-800">
                <Th className="w-[70px] text-center">S.No.</Th>
                <Th className="min-w-[250px]">Category Name</Th>
                <Th className="min-w-[130px]">Category ID</Th>
                <Th className="min-w-[110px]">Products</Th>
                <Th className="min-w-[120px]">Status</Th>
                <Th className="min-w-[130px] text-center">
                  Actions
                </Th>
              </tr>
            </thead>

            <tbody>
              {currentCategories.map((category, index) => {
                const image = getCategoryImage(category);

                return (
                  <tr
                    key={category.id}
                    className="h-[56px] transition-colors hover:bg-[#f0f5fa] dark:hover:bg-slate-800/60"
                  >
                    {/* SERIAL NUMBER */}
                    <Td className="text-center font-medium text-slate-500">
                      {startIndex + index + 1}
                    </Td>

                    {/* CATEGORY NAME */}
                    <Td>
                      <div className="flex items-center gap-3">
                        <div className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-lg border border-slate-200 bg-orange-50 text-lg dark:border-slate-700 dark:bg-slate-800">
                          {image ? (
                            <img
                              src={image}
                              alt={category.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            category.icon || "📦"
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[230px] truncate text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                            {category.name}
                          </p>

                          <p className="mt-0.5 max-w-[230px] truncate text-[11px] text-slate-400">
                            {category.description ||
                              "No description added"}
                          </p>
                        </div>
                      </div>
                    </Td>

                    {/* CATEGORY ID */}
                    <Td>
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {category.id}
                      </span>
                    </Td>

                    {/* PRODUCTS */}
                    <Td>
                      <div className="flex items-center gap-2">
                        <Package
                          size={15}
                          className="text-orange-500"
                        />
                        <span className="font-semibold text-slate-700 dark:text-slate-200">
                          {Number(category.count) || 0}
                        </span>
                      </div>
                    </Td>

                    {/* STATUS */}
                    <Td>
                      <StatusBadge
                        status={getCategoryStatus(category)}
                      />
                    </Td>

                    {/* ACTIONS */}
                    <Td className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <ActionButton
                          onClick={() =>
                            setSelectedCategory(category)
                          }
                          title="View Category"
                          color="bg-cyan-50 text-cyan-700 hover:bg-cyan-100 dark:bg-cyan-500/10 dark:text-cyan-400"
                        >
                          <Eye size={15} />
                        </ActionButton>

                        <ActionButton
                          onClick={() => openEditModal(category)}
                          title="Edit Category"
                          color="bg-orange-50 text-orange-600 hover:bg-orange-100 dark:bg-orange-500/10 dark:text-orange-400"
                        >
                          <Edit size={14} />
                        </ActionButton>

                        <ActionButton
                          onClick={() => setDeleteCategory(category)}
                          title="Delete Category"
                          color="bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-500/10 dark:text-red-400"
                        >
                          <Trash2 size={14} />
                        </ActionButton>
                      </div>
                    </Td>
                  </tr>
                );
              })}

              {/* EMPTY STATE */}
              {currentCategories.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-16 text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-slate-100 dark:bg-slate-800">
                      <FolderTree
                        size={23}
                        className="text-slate-400"
                      />
                    </div>

                    <h3 className="text-[14px] font-semibold text-slate-700 dark:text-white">
                      No Categories Found
                    </h3>

                    <p className="mt-1 text-[12px] text-slate-400">
                      No categories match your search or filter.
                    </p>

                    <button
                      onClick={resetFilters}
                      className="mt-3 text-[12px] font-semibold text-orange-600 hover:underline"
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
        <div className="flex flex-col justify-between gap-3 border-t border-[#dce1e8] px-4 py-3 sm:flex-row sm:items-center dark:border-slate-700">
          <p className="text-[12px] text-slate-500 dark:text-slate-400">
            Showing{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {firstEntry} - {lastEntry}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {filteredCategories.length}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1.5">
            <button
              disabled={safePage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              className="grid h-8 w-8 place-items-center rounded-md border border-slate-300 text-slate-500 transition hover:border-orange-400 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            )
              .slice(
                Math.max(0, Math.min(safePage - 2, totalPages - 3)),
                Math.max(3, Math.min(safePage + 1, totalPages))
              )
              .map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`grid h-8 min-w-8 place-items-center rounded-md px-2 text-[12px] font-semibold transition ${
                    safePage === page
                      ? "border border-orange-600 bg-orange-600 text-white"
                      : "border border-slate-300 bg-white text-slate-600 hover:border-orange-400 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  }`}
                >
                  {page}
                </button>
              ))}

            <button
              disabled={safePage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              className="grid h-8 w-8 place-items-center rounded-md border border-slate-300 text-slate-500 transition hover:border-orange-400 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW CATEGORY MODAL */}
      {selectedCategory && (
        <Modal onClose={() => setSelectedCategory(null)}>
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700">
            <div>
              <h3 className="text-[16px] font-bold text-slate-800 dark:text-white">
                Category Details
              </h3>
              <p className="mt-1 text-[12px] text-slate-400">
                Category information and overview
              </p>
            </div>

            <button
              onClick={() => setSelectedCategory(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-slate-200 bg-orange-50 text-3xl dark:border-slate-700 dark:bg-slate-800">
                {getCategoryImage(selectedCategory) ? (
                  <img
                    src={getCategoryImage(selectedCategory)}
                    alt={selectedCategory.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  selectedCategory.icon || "📦"
                )}
              </div>

              <div>
                <h4 className="text-[15px] font-bold text-slate-800 dark:text-white">
                  {selectedCategory.name}
                </h4>

                <p className="mt-1 text-[12px] text-slate-400">
                  Category ID: {selectedCategory.id}
                </p>

                <div className="mt-2">
                  <StatusBadge
                    status={getCategoryStatus(selectedCategory)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <p className="text-[11px] text-slate-400">
                  Total Products
                </p>
                <p className="mt-1 text-lg font-bold text-slate-800 dark:text-white">
                  {Number(selectedCategory.count) || 0}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                <p className="text-[11px] text-slate-400">
                  Category Status
                </p>
                <p className="mt-1 text-[14px] font-bold text-slate-800 dark:text-white">
                  {getCategoryStatus(selectedCategory)}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-semibold uppercase text-slate-400">
                Description
              </p>

              <p className="mt-2 text-[13px] leading-6 text-slate-600 dark:text-slate-300">
                {selectedCategory.description ||
                  "No description available."}
              </p>
            </div>
          </div>

          <div className="flex justify-end border-t border-slate-200 p-4 dark:border-slate-700">
            <button
              onClick={() => setSelectedCategory(null)}
              className="rounded-lg bg-orange-600 px-5 py-2 text-[12px] font-semibold text-white hover:bg-orange-700"
            >
              Close
            </button>
          </div>
        </Modal>
      )}

      {/* EDIT CATEGORY MODAL */}
      {editCategory && (
        <Modal onClose={() => setEditCategory(null)}>
          <form onSubmit={handleEditCategory}>
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-700">
              <div>
                <h3 className="text-[16px] font-bold text-slate-800 dark:text-white">
                  Edit Category
                </h3>
                <p className="mt-1 text-[12px] text-slate-400">
                  Update category information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditCategory(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-4 overflow-y-auto p-5">
              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Category Name *
                </label>

                <input
                  required
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      name: e.target.value,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                    Category Icon
                  </label>

                  <input
                    value={editForm.icon}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        icon: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[14px] outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                    Status
                  </label>

                  <select
                    value={editForm.status}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        status: e.target.value,
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Image URL
                </label>

                <input
                  value={editForm.image}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      image: e.target.value,
                    })
                  }
                  placeholder="https://example.com/image.jpg"
                  className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-[13px] outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-slate-700 dark:text-slate-300">
                  Description
                </label>

                <textarea
                  rows={4}
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      description: e.target.value,
                    })
                  }
                  className="w-full resize-none rounded-lg border border-slate-300 bg-white p-3 text-[13px] outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 p-4 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setEditCategory(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-[12px] font-semibold text-white hover:bg-orange-700"
              >
                <Save size={14} />
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteCategory && (
        <Modal
          onClose={() => setDeleteCategory(null)}
          size="max-w-sm"
        >
          <div className="p-6 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600 dark:bg-red-500/10">
              <Trash2 size={23} />
            </div>

            <h3 className="mt-4 text-[16px] font-bold text-slate-800 dark:text-white">
              Delete Category?
            </h3>

            <p className="mt-2 text-[13px] leading-5 text-slate-500 dark:text-slate-400">
              Are you sure you want to delete{" "}
              <strong className="text-slate-800 dark:text-white">
                {deleteCategory.name}
              </strong>
              ?
            </p>

            <p className="mt-2 text-[11px] text-red-500">
              This action cannot be undone.
            </p>

            <div className="mt-6 flex gap-2">
              <button
                onClick={() => setDeleteCategory(null)}
                className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-[12px] font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteCategory}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-[12px] font-semibold text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
