
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Tags,
  Plus,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Save,
  Globe,
} from "lucide-react";

const STORAGE_KEY = "packmate_brands";
const ITEMS_PER_PAGE = 8;

const defaultBrands = [
  {
    id: "BRD-001",
    name: "PackMate",
    slug: "packmate",
    description: "Premium packaging solutions.",
    logo: "",
    website: "https://packmate.com",
    status: "Active",
    createdAt: "2026-01-10",
  },
  {
    id: "BRD-002",
    name: "SafePack",
    slug: "safepack",
    description: "Safe and secure packaging products.",
    logo: "",
    website: "https://safepack.com",
    status: "Active",
    createdAt: "2026-01-15",
  },
  {
    id: "BRD-003",
    name: "EcoWrap",
    slug: "ecowrap",
    description: "Eco-friendly packaging products.",
    logo: "",
    website: "https://ecowrap.com",
    status: "Active",
    createdAt: "2026-02-05",
  },
  {
    id: "BRD-004",
    name: "QuickSeal",
    slug: "quickseal",
    description: "Reliable sealing and packaging products.",
    logo: "",
    website: "https://quickseal.com",
    status: "Inactive",
    createdAt: "2026-02-12",
  },
];

const inputClass =
  "w-full rounded-lg border border-[#dce1e8] bg-white px-3 py-2.5 text-[13px] text-slate-700 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ActionButton = ({ icon: Icon, variant, onClick, title }) => {
  const styles = {
    view: "border-cyan-200 bg-cyan-50 text-cyan-600 hover:bg-cyan-100",
    edit: "border-orange-200 bg-orange-50 text-orange-600 hover:bg-orange-100",
    delete: "border-red-200 bg-red-50 text-red-600 hover:bg-red-100",
  };

  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex h-[30px] w-[30px] items-center justify-center rounded-md border transition ${styles[variant]}`}
    >
      <Icon size={15} />
    </button>
  );
};

const Modal = ({ open, title, onClose, children, size = "max-w-lg" }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className={`w-full ${size} overflow-hidden rounded-xl bg-white shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#e5e9ef] px-5 py-4">
          <h3 className="text-[16px] font-semibold text-slate-800">
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={19} />
          </button>
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
};

const FormField = ({ label, children }) => (
  <div className="space-y-1.5">
    <label className="block text-[12px] font-semibold text-slate-600">
      {label}
    </label>
    {children}
  </div>
);

const Detail = ({ label, value }) => (
  <div className="rounded-lg border border-[#e5e9ef] bg-[#fafbfd] p-3">
    <p className="mb-1 text-[11px] font-medium text-slate-500">{label}</p>
    <p className="break-words text-[13px] font-semibold text-slate-700">
      {value || "-"}
    </p>
  </div>
);

export default function AdminBrands() {
  const [brands, setBrands] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultBrands;
    } catch {
      return defaultBrands;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [viewBrand, setViewBrand] = useState(null);
  const [editBrand, setEditBrand] = useState(null);
  const [deleteBrand, setDeleteBrand] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    slug: "",
    description: "",
    logo: "",
    website: "",
    status: "Active",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(brands));
  }, [brands]);

  const filteredBrands = useMemo(() => {
    return brands.filter((brand) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        brand.name?.toLowerCase().includes(searchValue) ||
        brand.id?.toLowerCase().includes(searchValue) ||
        brand.slug?.toLowerCase().includes(searchValue) ||
        brand.website?.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === "All" || brand.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [brands, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBrands.length / ITEMS_PER_PAGE)
  );

  const paginatedBrands = filteredBrands.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const startEntry =
    filteredBrands.length === 0
      ? 0
      : (currentPage - 1) * ITEMS_PER_PAGE + 1;

  const endEntry = Math.min(
    currentPage * ITEMS_PER_PAGE,
    filteredBrands.length
  );

  const openEditModal = (brand) => {
    setErrors({});
    setFormData({
      name: brand.name || "",
      slug: brand.slug || "",
      description: brand.description || "",
      logo: brand.logo || "",
      website: brand.website || "",
      status: brand.status || "Active",
    });
    setEditBrand(brand);
  };

  const handleNameChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: createSlug(value),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Brand name is required";
    }

    if (!formData.slug.trim()) {
      newErrors.slug = "Brand slug is required";
    }

    const duplicateName = brands.some(
      (brand) =>
        brand.id !== editBrand?.id &&
        brand.name.toLowerCase() === formData.name.trim().toLowerCase()
    );

    const duplicateSlug = brands.some(
      (brand) =>
        brand.id !== editBrand?.id &&
        brand.slug.toLowerCase() === formData.slug.trim().toLowerCase()
    );

    if (duplicateName) {
      newErrors.name = "This brand name already exists";
    }

    if (duplicateSlug) {
      newErrors.slug = "This brand slug already exists";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdateBrand = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setBrands((prev) =>
      prev.map((brand) =>
        brand.id === editBrand.id
          ? {
              ...brand,
              ...formData,
              name: formData.name.trim(),
              slug: formData.slug.trim(),
            }
          : brand
      )
    );

    setEditBrand(null);
    setErrors({});
  };

  const handleDeleteBrand = () => {
    if (!deleteBrand) return;

    setBrands((prev) =>
      prev.filter((brand) => brand.id !== deleteBrand.id)
    );

    setDeleteBrand(null);
  };

  const exportCSV = () => {
    const headers = [
      "Brand ID",
      "Brand Name",
      "Slug",
      "Description",
      "Website",
      "Status",
      "Created Date",
    ];

    const rows = filteredBrands.map((brand) => [
      brand.id,
      brand.name,
      brand.slug,
      brand.description,
      brand.website,
      brand.status,
      brand.createdAt,
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "packmate-brands.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#f4f6fa] ">
      {/* Page Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-slate-800">
            Brand Management
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Manage and organize all your product brands.
          </p>
        </div>

        <Link
          to="/admin/brands/add"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#ea580c] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#c94b09]"
        >
          <Plus size={17} />
          Add Brand
        </Link>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-[#dce1e8] bg-white shadow-sm">
        {/* Toolbar */}
        <div className="flex flex-col justify-between gap-3 border-b border-[#dce1e8] p-4 lg:flex-row lg:items-center">
          <div className="relative w-full lg:max-w-[300px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand..."
              className="w-full rounded-lg border border-[#dce1e8] py-2.5 pl-9 pr-3 text-[13px] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Filter
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none rounded-lg border border-[#dce1e8] bg-white py-2.5 pl-9 pr-8 text-[13px] text-slate-600 outline-none focus:border-orange-400"
              >
                <option value="All">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce1e8] px-3 py-2.5 text-[13px] font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <X size={15} />
              Reset
            </button>

            <button
              type="button"
              onClick={exportCSV}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dce1e8] px-3 py-2.5 text-[13px] font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <Download size={15} />
              Export
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse border border-[#dce1e8]">
            <thead>
              <tr className="bg-[#edf0f3]">
                <th className="w-[65px] border border-[#dce1e8] px-3 py-3 text-center text-[12px] font-semibold text-slate-600">
                  S.No.
                </th>
                <th className="border border-[#dce1e8] px-3 py-3 text-left text-[12px] font-semibold text-slate-600">
                  Brand Name
                </th>
                <th className="border border-[#dce1e8] px-3 py-3 text-left text-[12px] font-semibold text-slate-600">
                  Brand ID
                </th>
                <th className="border border-[#dce1e8] px-3 py-3 text-left text-[12px] font-semibold text-slate-600">
                  Slug
                </th>
                <th className="border border-[#dce1e8] px-3 py-3 text-left text-[12px] font-semibold text-slate-600">
                  Website
                </th>
                <th className="border border-[#dce1e8] px-3 py-3 text-left text-[12px] font-semibold text-slate-600">
                  Created Date
                </th>
                <th className="border border-[#dce1e8] px-3 py-3 text-center text-[12px] font-semibold text-slate-600">
                  Status
                </th>
                <th className="w-[125px] border border-[#dce1e8] px-3 py-3 text-center text-[12px] font-semibold text-slate-600">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedBrands.length > 0 ? (
                paginatedBrands.map((brand, index) => (
                  <tr
                    key={brand.id}
                    className="h-14 transition-colors hover:bg-[#f0f5fa]"
                  >
                    <td className="border border-[#dce1e8] px-3 py-2 text-center text-[13px] text-slate-600">
                      {(currentPage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#e5e9ef] bg-orange-50 text-orange-600">
                          {brand.logo ? (
                            <img
                              src={brand.logo}
                              alt={brand.name}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <Tags size={16} />
                          )}
                        </div>

                        <span className="text-[13px] font-semibold text-slate-700">
                          {brand.name}
                        </span>
                      </div>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2 text-[12px] font-medium text-slate-600">
                      {brand.id}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2 text-[13px] text-slate-600">
                      {brand.slug}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2">
                      {brand.website ? (
                        <a
                          href={brand.website}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-[180px] items-center gap-1 truncate text-[12px] text-blue-600 hover:underline"
                        >
                          <Globe size={13} />
                          {brand.website}
                        </a>
                      ) : (
                        <span className="text-[13px] text-slate-400">-</span>
                      )}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2 text-[13px] text-slate-600">
                      {formatDate(brand.createdAt)}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2 text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          brand.status === "Active"
                            ? "bg-cyan-50 text-cyan-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        {brand.status}
                      </span>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-2">
                      <div className="flex items-center justify-center gap-1.5">
                        <ActionButton
                          icon={Eye}
                          variant="view"
                          title="View Brand"
                          onClick={() => setViewBrand(brand)}
                        />
                        <ActionButton
                          icon={Edit}
                          variant="edit"
                          title="Edit Brand"
                          onClick={() => openEditModal(brand)}
                        />
                        <ActionButton
                          icon={Trash2}
                          variant="delete"
                          title="Delete Brand"
                          onClick={() => setDeleteBrand(brand)}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="border border-[#dce1e8] px-4 py-12 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <Tags size={22} />
                      </div>
                      <p className="text-[14px] font-semibold text-slate-700">
                        No Brands Found
                      </p>
                      <p className="mt-1 text-[12px] text-slate-400">
                        Try changing your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#dce1e8] px-4 py-3 sm:flex-row">
          <p className="text-[12px] text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">{startEntry}</span>
            {" - "}
            <span className="font-semibold text-slate-700">{endEntry}</span>
            {" of "}
            <span className="font-semibold text-slate-700">
              {filteredBrands.length}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#dce1e8] text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-8 min-w-8 rounded-md border px-2 text-[12px] font-medium transition ${
                    currentPage === page
                      ? "border-[#ea580c] bg-[#ea580c] text-white"
                      : "border-[#dce1e8] text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {page}
                </button>
              )
            )}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((prev) => Math.min(totalPages, prev + 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#dce1e8] text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* View Brand Modal */}
      <Modal
        open={!!viewBrand}
        title="Brand Details"
        onClose={() => setViewBrand(null)}
      >
        {viewBrand && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg border border-[#e5e9ef] bg-[#fafbfd] p-4">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border border-[#e5e9ef] bg-orange-50 text-orange-600">
                {viewBrand.logo ? (
                  <img
                    src={viewBrand.logo}
                    alt={viewBrand.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Tags size={25} />
                )}
              </div>
              <div>
                <h4 className="text-[16px] font-bold text-slate-800">
                  {viewBrand.name}
                </h4>
                <p className="mt-1 text-[12px] text-slate-500">
                  {viewBrand.id}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Detail label="Brand Name" value={viewBrand.name} />
              <Detail label="Brand ID" value={viewBrand.id} />
              <Detail label="Slug" value={viewBrand.slug} />
              <Detail label="Status" value={viewBrand.status} />
              <Detail
                label="Website"
                value={viewBrand.website}
              />
              <Detail
                label="Created Date"
                value={formatDate(viewBrand.createdAt)}
              />
            </div>

            <Detail
              label="Description"
              value={viewBrand.description}
            />

            <div className="flex justify-end border-t border-[#e5e9ef] pt-4">
              <button
                type="button"
                onClick={() => setViewBrand(null)}
                className="rounded-lg border border-[#dce1e8] px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Brand Modal */}
      <Modal
        open={!!editBrand}
        title="Edit Brand"
        onClose={() => {
          setEditBrand(null);
          setErrors({});
        }}
      >
        <form onSubmit={handleUpdateBrand} className="space-y-4">
          <FormField label="Brand Name *">
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="Enter brand name"
              className={inputClass}
            />
            {errors.name && (
              <p className="text-[11px] text-red-500">{errors.name}</p>
            )}
          </FormField>

          <FormField label="Brand Slug *">
            <input
              type="text"
              value={formData.slug}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  slug: e.target.value,
                }))
              }
              placeholder="brand-slug"
              className={inputClass}
            />
            {errors.slug && (
              <p className="text-[11px] text-red-500">{errors.slug}</p>
            )}
          </FormField>

          <FormField label="Logo URL">
            <input
              type="text"
              value={formData.logo}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  logo: e.target.value,
                }))
              }
              placeholder="Enter logo image URL"
              className={inputClass}
            />
          </FormField>

          <FormField label="Website">
            <input
              type="text"
              value={formData.website}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  website: e.target.value,
                }))
              }
              placeholder="https://example.com"
              className={inputClass}
            />
          </FormField>

          <FormField label="Description">
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  description: e.target.value,
                }))
              }
              placeholder="Enter brand description"
              className={inputClass}
            />
          </FormField>

          <FormField label="Status">
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  status: e.target.value,
                }))
              }
              className={inputClass}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </FormField>

          <div className="flex justify-end gap-2 border-t border-[#e5e9ef] pt-4">
            <button
              type="button"
              onClick={() => {
                setEditBrand(null);
                setErrors({});
              }}
              className="rounded-lg border border-[#dce1e8] px-4 py-2.5 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#ea580c] px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-[#c94b09]"
            >
              <Save size={15} />
              Update Brand
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        open={!!deleteBrand}
        title="Delete Brand"
        onClose={() => setDeleteBrand(null)}
        size="max-w-sm"
      >
        {deleteBrand && (
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <Trash2 size={22} />
            </div>

            <p className="text-[14px] font-semibold text-slate-800">
              Are you sure you want to delete this brand?
            </p>

            <p className="mt-2 text-[13px] text-slate-500">
              You are deleting{" "}
              <span className="font-semibold text-slate-700">
                {deleteBrand.name}
              </span>
              . This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-2 border-t border-[#e5e9ef] pt-4">
              <button
                type="button"
                onClick={() => setDeleteBrand(null)}
                className="rounded-lg border border-[#dce1e8] px-4 py-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteBrand}
                className="rounded-lg bg-red-500 px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-red-600"
              >
                Delete Brand
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
