
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Boxes,
  Package,
  AlertTriangle,
  XCircle,
  Plus,
  Minus,
  Eye,
  Edit,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ArrowDownToLine,
  ArrowUpFromLine,
  History,
  CheckCircle2,
  Save,
} from "lucide-react";

const STORAGE_KEY = "packmate_inventory";
const HISTORY_KEY = "packmate_inventory_history";
const ITEMS_PER_PAGE = 8;

const initialInventory = [
  {
    id: "INV-1001",
    productId: "PRD-001",
    name: "Premium Corrugated Box",
    sku: "PCB-001",
    category: "Packaging Boxes",
    image: "",
    stock: 250,
    minStock: 50,
    maxStock: 500,
    unit: "Pcs",
    costPrice: 18,
    sellingPrice: 25,
    status: "Active",
  },
  {
    id: "INV-1002",
    productId: "PRD-002",
    name: "Kraft Paper Box",
    sku: "KPB-002",
    category: "Kraft Packaging",
    image: "",
    stock: 35,
    minStock: 50,
    maxStock: 300,
    unit: "Pcs",
    costPrice: 12,
    sellingPrice: 18,
    status: "Active",
  },
  {
    id: "INV-1003",
    productId: "PRD-003",
    name: "Shipping Carton Box",
    sku: "SCB-003",
    category: "Shipping Boxes",
    image: "",
    stock: 0,
    minStock: 30,
    maxStock: 200,
    unit: "Pcs",
    costPrice: 22,
    sellingPrice: 32,
    status: "Active",
  },
  {
    id: "INV-1004",
    productId: "PRD-004",
    name: "Bubble Wrap Roll",
    sku: "BWR-004",
    category: "Protective Packaging",
    image: "",
    stock: 120,
    minStock: 25,
    maxStock: 250,
    unit: "Roll",
    costPrice: 85,
    sellingPrice: 120,
    status: "Active",
  },
  {
    id: "INV-1005",
    productId: "PRD-005",
    name: "Self Adhesive Courier Bag",
    sku: "SAC-005",
    category: "Courier Bags",
    image: "",
    stock: 18,
    minStock: 40,
    maxStock: 300,
    unit: "Pcs",
    costPrice: 4,
    sellingPrice: 7,
    status: "Active",
  },
  {
    id: "INV-1006",
    productId: "PRD-006",
    name: "Printed Paper Carry Bag",
    sku: "PCB-006",
    category: "Paper Bags",
    image: "",
    stock: 400,
    minStock: 100,
    maxStock: 600,
    unit: "Pcs",
    costPrice: 8,
    sellingPrice: 14,
    status: "Active",
  },
  {
    id: "INV-1007",
    productId: "PRD-007",
    name: "Stretch Film Roll",
    sku: "SFR-007",
    category: "Protective Packaging",
    image: "",
    stock: 65,
    minStock: 20,
    maxStock: 150,
    unit: "Roll",
    costPrice: 95,
    sellingPrice: 135,
    status: "Active",
  },
  {
    id: "INV-1008",
    productId: "PRD-008",
    name: "Small Shipping Box",
    sku: "SSB-008",
    category: "Shipping Boxes",
    image: "",
    stock: 12,
    minStock: 25,
    maxStock: 150,
    unit: "Pcs",
    costPrice: 10,
    sellingPrice: 16,
    status: "Active",
  },
  {
    id: "INV-1009",
    productId: "PRD-009",
    name: "Packaging Tape",
    sku: "PT-009",
    category: "Packaging Accessories",
    image: "",
    stock: 180,
    minStock: 40,
    maxStock: 300,
    unit: "Roll",
    costPrice: 18,
    sellingPrice: 28,
    status: "Active",
  },
];

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const getStockStatus = (item) => {
  if (Number(item.stock) <= 0) return "Out of Stock";
  if (Number(item.stock) <= Number(item.minStock)) return "Low Stock";
  return "In Stock";
};

const formatCurrency = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function Inventory() {
  const [inventory, setInventory] = useState(() =>
    readStorage(STORAGE_KEY, initialInventory)
  );

  const [history, setHistory] = useState(() =>
    readStorage(HISTORY_KEY, [])
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [modal, setModal] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const [adjustment, setAdjustment] = useState({
    type: "Stock In",
    quantity: "",
    reason: "",
    note: "",
  });

  const [form, setForm] = useState({
    stock: "",
    minStock: "",
    maxStock: "",
    costPrice: "",
    sellingPrice: "",
    status: "Active",
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const stats = useMemo(() => {
    const totalProducts = inventory.length;
    const totalStock = inventory.reduce(
      (sum, item) => sum + Number(item.stock || 0),
      0
    );

    const inStock = inventory.filter(
      (item) => getStockStatus(item) === "In Stock"
    ).length;

    const lowStock = inventory.filter(
      (item) => getStockStatus(item) === "Low Stock"
    ).length;

    const outOfStock = inventory.filter(
      (item) => getStockStatus(item) === "Out of Stock"
    ).length;

    const stockValue = inventory.reduce(
      (sum, item) =>
        sum + Number(item.stock || 0) * Number(item.costPrice || 0),
      0
    );

    return {
      totalProducts,
      totalStock,
      inStock,
      lowStock,
      outOfStock,
      stockValue,
    };
  }, [inventory]);

  const categories = useMemo(
    () => [...new Set(inventory.map((item) => item.category))],
    [inventory]
  );

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.name?.toLowerCase().includes(query) ||
        item.sku?.toLowerCase().includes(query) ||
        item.productId?.toLowerCase().includes(query) ||
        item.category?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" ||
        getStockStatus(item) === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [inventory, search, statusFilter, categoryFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredInventory.length / ITEMS_PER_PAGE)
  );

  const paginatedInventory = filteredInventory.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const openAdjustModal = (item) => {
    setSelectedItem(item);
    setAdjustment({
      type: "Stock In",
      quantity: "",
      reason: "",
      note: "",
    });
    setModal("adjust");
  };

  const openEditModal = (item) => {
    setSelectedItem(item);
    setForm({
      stock: item.stock,
      minStock: item.minStock,
      maxStock: item.maxStock,
      costPrice: item.costPrice,
      sellingPrice: item.sellingPrice,
      status: item.status,
    });
    setModal("edit");
  };

  const openViewModal = (item) => {
    setSelectedItem(item);
    setModal("view");
  };

  const handleAdjustment = (e) => {
    e.preventDefault();

    const quantity = Number(adjustment.quantity);

    if (!quantity || quantity <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    if (!adjustment.reason.trim()) {
      alert("Please select an adjustment reason.");
      return;
    }

    const currentItem = inventory.find(
      (item) => item.id === selectedItem.id
    );

    if (!currentItem) return;

    const newStock =
      adjustment.type === "Stock In"
        ? Number(currentItem.stock) + quantity
        : Number(currentItem.stock) - quantity;

    if (newStock < 0) {
      alert("Stock quantity cannot be negative.");
      return;
    }

    setInventory((prev) =>
      prev.map((item) =>
        item.id === selectedItem.id
          ? { ...item, stock: newStock }
          : item
      )
    );

    const newHistory = {
      id: `HIS-${Date.now()}`,
      productName: selectedItem.name,
      sku: selectedItem.sku,
      type: adjustment.type,
      quantity,
      previousStock: Number(currentItem.stock),
      newStock,
      reason: adjustment.reason,
      note: adjustment.note,
      date: new Date().toISOString(),
    };

    setHistory((prev) => [newHistory, ...prev]);
    setModal("");
    setSelectedItem(null);
  };

  const handleEditSave = (e) => {
    e.preventDefault();

    const updatedStock = Number(form.stock);
    const minStock = Number(form.minStock);
    const maxStock = Number(form.maxStock);

    if (
      updatedStock < 0 ||
      minStock < 0 ||
      maxStock < 0 ||
      Number(form.costPrice) < 0 ||
      Number(form.sellingPrice) < 0
    ) {
      alert("Please enter valid positive values.");
      return;
    }

    if (maxStock < minStock) {
      alert("Maximum stock must be greater than minimum stock.");
      return;
    }

    const previousStock = Number(selectedItem.stock);

    setInventory((prev) =>
      prev.map((item) =>
        item.id === selectedItem.id
          ? {
              ...item,
              stock: updatedStock,
              minStock,
              maxStock,
              costPrice: Number(form.costPrice),
              sellingPrice: Number(form.sellingPrice),
              status: form.status,
            }
          : item
      )
    );

    if (previousStock !== updatedStock) {
      setHistory((prev) => [
        {
          id: `HIS-${Date.now()}`,
          productName: selectedItem.name,
          sku: selectedItem.sku,
          type: "Manual Update",
          quantity: Math.abs(updatedStock - previousStock),
          previousStock,
          newStock: updatedStock,
          reason: "Manual stock update",
          note: "Stock updated from inventory edit.",
          date: new Date().toISOString(),
        },
        ...prev,
      ]);
    }

    setModal("");
    setSelectedItem(null);
  };

  const exportCSV = () => {
    const headers = [
      "Product ID",
      "Product Name",
      "SKU",
      "Category",
      "Stock",
      "Minimum Stock",
      "Maximum Stock",
      "Unit",
      "Cost Price",
      "Selling Price",
      "Stock Status",
    ];

    const rows = filteredInventory.map((item) => [
      item.productId,
      item.name,
      item.sku,
      item.category,
      item.stock,
      item.minStock,
      item.maxStock,
      item.unit,
      item.costPrice,
      item.sellingPrice,
      getStockStatus(item),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "packmate-inventory.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportHistoryCSV = () => {
    const headers = [
      "Date",
      "Product",
      "SKU",
      "Type",
      "Quantity",
      "Previous Stock",
      "New Stock",
      "Reason",
      "Note",
    ];

    const rows = history.map((item) => [
      new Date(item.date).toLocaleString("en-IN"),
      item.productName,
      item.sku,
      item.type,
      item.quantity,
      item.previousStock,
      item.newStock,
      item.reason,
      item.note,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "packmate-stock-history.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCategoryFilter("All");
    setCurrentPage(1);
  };

  const statusStyle = (status) => {
    switch (status) {
      case "In Stock":
        return "bg-cyan-50 text-cyan-700 border-cyan-200";
      case "Low Stock":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Out of Stock":
        return "bg-red-50 text-red-600 border-red-200";
      default:
        return "bg-gray-100 text-gray-600 border-gray-200";
    }
  };

  const closeModal = () => {
    setModal("");
    setSelectedItem(null);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] ">
      {/* PAGE HEADER */}
      <div className="mb-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[22px] font-bold text-[#202938]">
            Inventory Management
          </h1>
          <p className="mt-1 text-[12px] text-gray-500">
            Manage product stock, monitor inventory levels and track stock movements.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setShowHistory(true)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-[12px] font-semibold text-gray-600 shadow-sm transition hover:bg-gray-50"
          >
            <History size={15} />
            Stock History
          </button>

          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-3 py-2 text-[12px] font-semibold text-white shadow-sm transition hover:bg-[#e66a2e]"
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>

      {/* STAT CARDS */}
      {/* <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Products"
          value={stats.totalProducts}
          subtitle="Products tracked"
          icon={<Package size={19} />}
          color="orange"
        />
        <StatCard
          title="In Stock"
          value={stats.inStock}
          subtitle={`${stats.totalStock.toLocaleString("en-IN")} total units`}
          icon={<CheckCircle2 size={19} />}
          color="cyan"
        />
        <StatCard
          title="Low Stock"
          value={stats.lowStock}
          subtitle="Need stock attention"
          icon={<AlertTriangle size={19} />}
          color="amber"
        />
        <StatCard
          title="Out of Stock"
          value={stats.outOfStock}
          subtitle="Products unavailable"
          icon={<XCircle size={19} />}
          color="red"
        />
      </div> */}

      {/* INVENTORY VALUE */}
      {/* <div className="mb-5 flex flex-col justify-between gap-2 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-white p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-[#F0783C]">
            <Boxes size={21} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">
              Total Inventory Cost Value
            </p>
            <h2 className="mt-0.5 text-[21px] font-bold text-gray-800">
              {formatCurrency(stats.stockValue)}
            </h2>
          </div>
        </div>
        <p className="text-[11px] text-gray-500">
          Based on available stock × product cost price
        </p>
      </div> */}

      {/* LOW STOCK ALERT */}
      {/* {stats.lowStock + stats.outOfStock > 0 && (
        <div className="mb-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
          <AlertTriangle
            size={18}
            className="mt-0.5 shrink-0 text-amber-600"
          />
          <div>
            <p className="text-[12px] font-bold text-amber-800">
              Inventory Attention Required
            </p>
            <p className="mt-0.5 text-[11px] text-amber-700">
              {stats.lowStock} product(s) have low stock and {stats.outOfStock} product(s) are out of stock.
              Please review and update stock quantities.
            </p>
          </div>
        </div>
      )} */}

      {/* INVENTORY TABLE CARD */}
      <div className="overflow-hidden rounded-xl border border-[#e1e5eb] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-[15px] font-bold text-gray-800">
              Product Inventory
            </h2>
            <p className="mt-0.5 text-[11px] text-gray-500">
              View and manage stock for all products
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[190px] flex-1 sm:flex-none">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Search product, SKU..."
                className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[12px] outline-none transition focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100 sm:w-[220px]"
              />
            </div>

            <div className="relative">
              <Filter
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-9 rounded-lg border border-gray-200 bg-white pl-8 pr-7 text-[11px] text-gray-600 outline-none focus:border-[#F0783C]"
              >
                <option value="All">All Status</option>
                <option value="In Stock">In Stock</option>
                <option value="Low Stock">Low Stock</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 max-w-[160px] rounded-lg border border-gray-200 bg-white px-2 text-[11px] text-gray-600 outline-none focus:border-[#F0783C]"
            >
              <option value="All">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            {(search || statusFilter !== "All" || categoryFilter !== "All") && (
              <button
                onClick={resetFilters}
                className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-2.5 text-[11px] text-gray-500 hover:bg-gray-50"
              >
                <RefreshCw size={12} />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* TABLE */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3]">
                {[
                  "PRODUCT",
                  "SKU / CATEGORY",
                  "AVAILABLE STOCK",
                  "MIN. STOCK",
                  "COST PRICE",
                  "SELLING PRICE",
                  "STOCK STATUS",
                  "ACTIONS",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="border border-[#dce1e8] px-3 py-3 text-[10px] font-bold tracking-wide text-gray-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paginatedInventory.map((item) => {
                const stockStatus = getStockStatus(item);

                return (
                  <tr
                    key={item.id}
                    className="transition hover:bg-[#f7f9fc]"
                  >
                    <td className="border border-[#e5e8ed] px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
                          <Package size={17} />
                        </div>
                        <div>
                          <p className="max-w-[190px] truncate text-[12px] font-semibold text-gray-800">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-gray-400">
                            {item.productId}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3">
                      <p className="text-[11px] font-semibold text-gray-700">
                        {item.sku}
                      </p>
                      <p className="mt-0.5 text-[10px] text-gray-400">
                        {item.category}
                      </p>
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-gray-800">
                          {Number(item.stock).toLocaleString("en-IN")}
                        </span>
                        <span className="text-[10px] text-gray-400">
                          {item.unit}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className={`h-full rounded-full ${
                            stockStatus === "Out of Stock"
                              ? "bg-red-500"
                              : stockStatus === "Low Stock"
                              ? "bg-amber-400"
                              : "bg-cyan-500"
                          }`}
                          style={{
                            width: `${Math.min(
                              100,
                              item.maxStock > 0
                                ? (item.stock / item.maxStock) * 100
                                : 0
                            )}%`,
                          }}
                        />
                      </div>
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3 text-[12px] text-gray-600">
                      {item.minStock} {item.unit}
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3 text-[12px] font-medium text-gray-700">
                      {formatCurrency(item.costPrice)}
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3 text-[12px] font-medium text-gray-700">
                      {formatCurrency(item.sellingPrice)}
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyle(
                          stockStatus
                        )}`}
                      >
                        {stockStatus}
                      </span>
                    </td>

                    <td className="border border-[#e5e8ed] px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <ActionButton
                          title="View Details"
                          color="cyan"
                          onClick={() => openViewModal(item)}
                        >
                          <Eye size={14} />
                        </ActionButton>

                        <ActionButton
                          title="Adjust Stock"
                          color="green"
                          onClick={() => openAdjustModal(item)}
                        >
                          <ArrowDownToLine size={14} />
                        </ActionButton>

                        <ActionButton
                          title="Edit Inventory"
                          color="orange"
                          onClick={() => openEditModal(item)}
                        >
                          <Edit size={14} />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {paginatedInventory.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="border border-[#e5e8ed] px-4 py-12 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <Package size={30} className="mb-2 text-gray-300" />
                      <p className="text-[13px] font-semibold text-gray-600">
                        No Inventory Found
                      </p>
                      <p className="mt-1 text-[11px] text-gray-400">
                        Try changing your search or filters.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-[11px] text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">
              {filteredInventory.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" - "}
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredInventory.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {filteredInventory.length}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1)
              .slice(
                Math.max(0, currentPage - 3),
                Math.max(0, currentPage - 3) + 5
              )
              .map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-8 min-w-8 rounded-md px-2 text-[11px] font-semibold transition ${
                    currentPage === page
                      ? "bg-[#F0783C] text-white"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW MODAL */}
      {modal === "view" && selectedItem && (
        <Modal title="Inventory Details" onClose={closeModal}>
          <div className="mb-4 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-[#F0783C]">
              <Package size={23} />
            </div>
            <div>
              <h3 className="text-[14px] font-bold text-gray-800">
                {selectedItem.name}
              </h3>
              <p className="mt-1 text-[11px] text-gray-500">
                {selectedItem.productId} · {selectedItem.sku}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Detail label="Category" value={selectedItem.category} />
            <Detail label="Available Stock" value={`${selectedItem.stock} ${selectedItem.unit}`} />
            <Detail label="Minimum Stock" value={`${selectedItem.minStock} ${selectedItem.unit}`} />
            <Detail label="Maximum Stock" value={`${selectedItem.maxStock} ${selectedItem.unit}`} />
            <Detail label="Cost Price" value={formatCurrency(selectedItem.costPrice)} />
            <Detail label="Selling Price" value={formatCurrency(selectedItem.sellingPrice)} />
            <Detail
              label="Stock Status"
              value={getStockStatus(selectedItem)}
            />
            <Detail label="Product Status" value={selectedItem.status} />
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              onClick={closeModal}
              className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
            >
              Close
            </button>
            <button
              onClick={() => openAdjustModal(selectedItem)}
              className="rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
            >
              Adjust Stock
            </button>
          </div>
        </Modal>
      )}

      {/* ADJUST STOCK MODAL */}
      {modal === "adjust" && selectedItem && (
        <Modal title="Adjust Product Stock" onClose={closeModal}>
          <div className="mb-4 rounded-lg border border-gray-100 bg-gray-50 p-3">
            <p className="text-[12px] font-bold text-gray-800">
              {selectedItem.name}
            </p>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-gray-500">
                Current Available Stock
              </span>
              <span className="text-[15px] font-bold text-[#F0783C]">
                {selectedItem.stock} {selectedItem.unit}
              </span>
            </div>
          </div>

          <form onSubmit={handleAdjustment} className="space-y-3">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                Adjustment Type *
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAdjustment((prev) => ({
                      ...prev,
                      type: "Stock In",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-lg border p-2.5 text-[12px] font-semibold ${
                    adjustment.type === "Stock In"
                      ? "border-green-300 bg-green-50 text-green-700"
                      : "border-gray-200 text-gray-500"
                  }`}
                >
                  <ArrowDownToLine size={15} />
                  Stock In
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setAdjustment((prev) => ({
                      ...prev,
                      type: "Stock Out",
                    }))
                  }
                  className={`flex items-center justify-center gap-2 rounded-lg border p-2.5 text-[12px] font-semibold ${
                    adjustment.type === "Stock Out"
                      ? "border-red-300 bg-red-50 text-red-600"
                      : "border-gray-200 text-gray-500"
                  }`}
                >
                  <ArrowUpFromLine size={15} />
                  Stock Out
                </button>
              </div>
            </div>

            <FormField label="Quantity *">
              <input
                type="number"
                min="1"
                required
                value={adjustment.quantity}
                onChange={(e) =>
                  setAdjustment((prev) => ({
                    ...prev,
                    quantity: e.target.value,
                  }))
                }
                placeholder="Enter quantity"
                className="form-input"
              />
            </FormField>

            <FormField label="Reason *">
              <select
                required
                value={adjustment.reason}
                onChange={(e) =>
                  setAdjustment((prev) => ({
                    ...prev,
                    reason: e.target.value,
                  }))
                }
                className="form-input"
              >
                <option value="">Select reason</option>
                {(
                  adjustment.type === "Stock In"
                    ? [
                        "New Purchase",
                        "Customer Return",
                        "Stock Correction",
                        "Other",
                      ]
                    : [
                        "Customer Order",
                        "Damaged Products",
                        "Lost Stock",
                        "Stock Correction",
                        "Other",
                      ]
                ).map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Note (Optional)">
              <textarea
                rows="3"
                value={adjustment.note}
                onChange={(e) =>
                  setAdjustment((prev) => ({
                    ...prev,
                    note: e.target.value,
                  }))
                }
                placeholder="Add adjustment details..."
                className="form-input resize-none"
              />
            </FormField>

            {adjustment.quantity && Number(adjustment.quantity) > 0 && (
              <div className="rounded-lg border border-orange-100 bg-orange-50 p-3">
                <p className="text-[11px] text-gray-600">
                  Estimated New Stock
                </p>
                <p className="mt-1 text-[17px] font-bold text-[#F0783C]">
                  {adjustment.type === "Stock In"
                    ? Number(selectedItem.stock) +
                      Number(adjustment.quantity)
                    : Number(selectedItem.stock) -
                      Number(adjustment.quantity)}{" "}
                  {selectedItem.unit}
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
              >
                <Save size={14} />
                Save Adjustment
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT INVENTORY MODAL */}
      {modal === "edit" && selectedItem && (
        <Modal title="Edit Inventory" onClose={closeModal}>
          <form onSubmit={handleEditSave} className="space-y-3">
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-[12px] font-bold text-gray-800">
                {selectedItem.name}
              </p>
              <p className="mt-1 text-[10px] text-gray-500">
                {selectedItem.sku}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Available Stock">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stock: e.target.value }))
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Minimum Stock">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.minStock}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      minStock: e.target.value,
                    }))
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Maximum Stock">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.maxStock}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      maxStock: e.target.value,
                    }))
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Cost Price (₹)">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.costPrice}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      costPrice: e.target.value,
                    }))
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Selling Price (₹)">
                <input
                  type="number"
                  min="0"
                  required
                  value={form.sellingPrice}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      sellingPrice: e.target.value,
                    }))
                  }
                  className="form-input"
                />
              </FormField>

              <FormField label="Product Status">
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="form-input"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </FormField>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
              >
                <Save size={14} />
                Save Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* STOCK HISTORY DRAWER */}
      {showHistory && (
        <div className="fixed inset-0 z-[100] flex justify-end bg-black/40">
          <div className="flex h-full w-full max-w-[650px] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 p-4">
              <div>
                <h2 className="text-[16px] font-bold text-gray-800">
                  Stock Movement History
                </h2>
                <p className="mt-1 text-[11px] text-gray-500">
                  Track all inventory adjustments
                </p>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              <div className="mb-3 flex justify-end">
                <button
                  onClick={exportHistoryCSV}
                  disabled={history.length === 0}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                >
                  <Download size={14} />
                  Export History
                </button>
              </div>

              {history.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-center">
                  <History size={34} className="mb-3 text-gray-300" />
                  <p className="text-[13px] font-semibold text-gray-600">
                    No Stock History
                  </p>
                  <p className="mt-1 text-[11px] text-gray-400">
                    Stock adjustments will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {history.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-lg border border-gray-100 p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[12px] font-bold text-gray-800">
                            {entry.productName}
                          </p>
                          <p className="mt-0.5 text-[10px] text-gray-400">
                            {entry.sku}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                            entry.type === "Stock In"
                              ? "bg-green-50 text-green-700"
                              : entry.type === "Stock Out"
                              ? "bg-red-50 text-red-600"
                              : "bg-blue-50 text-blue-700"
                          }`}
                        >
                          {entry.type}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-gray-50 p-2.5">
                        <div>
                          <p className="text-[9px] text-gray-400">Previous</p>
                          <p className="mt-1 text-[12px] font-bold text-gray-700">
                            {entry.previousStock}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-gray-400">Changed</p>
                          <p className="mt-1 text-[12px] font-bold text-[#F0783C]">
                            {entry.type === "Stock Out" ? "-" : "+"}
                            {entry.quantity}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] text-gray-400">New Stock</p>
                          <p className="mt-1 text-[12px] font-bold text-gray-800">
                            {entry.newStock}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                        <p className="text-[10px] text-gray-500">
                          Reason: {entry.reason}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {new Date(entry.date).toLocaleString("en-IN")}
                        </p>
                      </div>

                      {entry.note && (
                        <p className="mt-2 text-[10px] text-gray-500">
                          Note: {entry.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* REUSABLE COMPONENTS */

function StatCard({ title, value, subtitle, icon, color }) {
  const colors = {
    orange: "bg-orange-50 text-[#F0783C]",
    cyan: "bg-cyan-50 text-cyan-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-500",
  };

  return (
    <div className="rounded-xl border border-[#e5e8ee] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-semibold text-gray-500">{title}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${colors[color]}`}>
          {icon}
        </div>
      </div>
      <h3 className="mt-2 text-[23px] font-bold text-gray-800">
        {Number(value).toLocaleString("en-IN")}
      </h3>
      <p className="mt-1 text-[10px] text-gray-400">{subtitle}</p>
    </div>
  );
}

function ActionButton({ children, title, color, onClick }) {
  const styles = {
    cyan: "bg-cyan-50 text-cyan-600 hover:bg-cyan-100",
    green: "bg-green-50 text-green-600 hover:bg-green-100",
    orange: "bg-orange-50 text-[#F0783C] hover:bg-orange-100",
  };

  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex h-7 w-7 items-center justify-center rounded-md transition ${styles[color]}`}
    >
      {children}
    </button>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-xl bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3.5">
          <h2 className="text-[15px] font-bold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
        {label}
      </label>
      {children}
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-100 p-3">
      <p className="text-[10px] text-gray-400">{label}</p>
      <p className="mt-1 break-words text-[12px] font-semibold text-gray-700">
        {value}
      </p>
    </div>
  );
}
