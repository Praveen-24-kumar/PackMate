
import React, { useEffect, useMemo, useState } from "react";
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
  Truck,
  Package,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  ClipboardList,
  IndianRupee,
  Boxes,
} from "lucide-react";

const SHIPPING_KEY = "packmate_shipping";
const ORDERS_KEY = "packmate_orders";
const ITEMS_PER_PAGE = 8;

const STATUS_OPTIONS = [
  "Pending",
  "Packed",
  "Shipped",
  "In Transit",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const COURIERS = [
  "Blue Dart",
  "Delhivery",
  "DTDC",
  "India Post",
  "Ecom Express",
  "Xpressbees",
  "Other",
];

const initialShipments = [
  {
    id: "SHP-1001",
    orderId: "ORD-2026-1001",
    customer: "Rahul Sharma",
    email: "rahul@gmail.com",
    phone: "9876543210",
    address: "Sector 18, Noida, Uttar Pradesh",
    courier: "Blue Dart",
    trackingId: "BD123456789",
    shippingDate: "2026-11-18",
    expectedDate: "2026-11-25",
    deliveryDate: "",
    shippingCost: 120,
    weight: "2.5 kg",
    status: "In Transit",
    paymentStatus: "Paid",
    note: "Handle with care",
    createdAt: "2026-11-18",
  },
  {
    id: "SHP-1002",
    orderId: "ORD-2026-1002",
    customer: "Priya Verma",
    email: "priya@gmail.com",
    phone: "9876543211",
    address: "Indirapuram, Ghaziabad, Uttar Pradesh",
    courier: "Delhivery",
    trackingId: "DL987654321",
    shippingDate: "2026-11-19",
    expectedDate: "2026-11-24",
    deliveryDate: "",
    shippingCost: 90,
    weight: "1.2 kg",
    status: "Shipped",
    paymentStatus: "Paid",
    note: "",
    createdAt: "2026-11-19",
  },
  {
    id: "SHP-1003",
    orderId: "ORD-2026-1003",
    customer: "Amit Kumar",
    email: "amit@gmail.com",
    phone: "9876543212",
    address: "Dwarka, New Delhi",
    courier: "DTDC",
    trackingId: "DT456789123",
    shippingDate: "2026-11-20",
    expectedDate: "2026-11-26",
    deliveryDate: "",
    shippingCost: 150,
    weight: "3 kg",
    status: "Packed",
    paymentStatus: "Paid",
    note: "Fragile items",
    createdAt: "2026-11-20",
  },
  {
    id: "SHP-1004",
    orderId: "ORD-2026-1004",
    customer: "Neha Gupta",
    email: "neha@gmail.com",
    phone: "9876543213",
    address: "Lajpat Nagar, New Delhi",
    courier: "Ecom Express",
    trackingId: "EC123456789",
    shippingDate: "2026-11-17",
    expectedDate: "2026-11-21",
    deliveryDate: "2026-11-21",
    shippingCost: 80,
    weight: "800 g",
    status: "Delivered",
    paymentStatus: "Paid",
    note: "",
    createdAt: "2026-11-17",
  },
  {
    id: "SHP-1005",
    orderId: "ORD-2026-1005",
    customer: "Vikas Singh",
    email: "vikas@gmail.com",
    phone: "9876543214",
    address: "Civil Lines, Jaipur, Rajasthan",
    courier: "India Post",
    trackingId: "IP456123789",
    shippingDate: "2026-11-21",
    expectedDate: "2026-11-29",
    deliveryDate: "",
    shippingCost: 110,
    weight: "1.8 kg",
    status: "Pending",
    paymentStatus: "Pending",
    note: "",
    createdAt: "2026-11-21",
  },
  {
    id: "SHP-1006",
    orderId: "ORD-2026-1006",
    customer: "Anjali Patel",
    email: "anjali@gmail.com",
    phone: "9876543215",
    address: "Vastrapur, Ahmedabad, Gujarat",
    courier: "Xpressbees",
    trackingId: "XB789456123",
    shippingDate: "2026-11-20",
    expectedDate: "2026-11-26",
    deliveryDate: "",
    shippingCost: 130,
    weight: "2 kg",
    status: "Out for Delivery",
    paymentStatus: "Paid",
    note: "",
    createdAt: "2026-11-20",
  },
  {
    id: "SHP-1007",
    orderId: "ORD-2026-1007",
    customer: "Rohit Yadav",
    email: "rohit@gmail.com",
    phone: "9876543216",
    address: "Gomti Nagar, Lucknow, Uttar Pradesh",
    courier: "Delhivery",
    trackingId: "DL456789012",
    shippingDate: "2026-11-16",
    expectedDate: "2026-11-22",
    deliveryDate: "",
    shippingCost: 100,
    weight: "1 kg",
    status: "Cancelled",
    paymentStatus: "Refunded",
    note: "Customer cancelled order",
    createdAt: "2026-11-16",
  },
  {
    id: "SHP-1008",
    orderId: "ORD-2026-1008",
    customer: "Pooja Mehta",
    email: "pooja@gmail.com",
    phone: "9876543217",
    address: "Andheri West, Mumbai, Maharashtra",
    courier: "Blue Dart",
    trackingId: "BD789123456",
    shippingDate: "2026-11-22",
    expectedDate: "2026-11-27",
    deliveryDate: "",
    shippingCost: 160,
    weight: "4 kg",
    status: "In Transit",
    paymentStatus: "Paid",
    note: "",
    createdAt: "2026-11-22",
  },
  {
    id: "SHP-1009",
    orderId: "ORD-2026-1009",
    customer: "Karan Malhotra",
    email: "karan@gmail.com",
    phone: "9876543218",
    address: "Model Town, Ludhiana, Punjab",
    courier: "DTDC",
    trackingId: "DT789123456",
    shippingDate: "2026-11-22",
    expectedDate: "2026-11-28",
    deliveryDate: "",
    shippingCost: 95,
    weight: "1.5 kg",
    status: "Pending",
    paymentStatus: "Paid",
    note: "",
    createdAt: "2026-11-22",
  },
];

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const saveStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const formatDate = (date) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const currency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    Packed: "bg-blue-50 text-blue-700 border-blue-200",
    Shipped: "bg-indigo-50 text-indigo-700 border-indigo-200",
    "In Transit": "bg-purple-50 text-purple-700 border-purple-200",
    "Out for Delivery": "bg-orange-50 text-orange-700 border-orange-200",
    Delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Cancelled: "bg-red-50 text-red-700 border-red-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
};

const emptyForm = {
  orderId: "",
  customer: "",
  email: "",
  phone: "",
  address: "",
  courier: "Delhivery",
  trackingId: "",
  shippingDate: new Date().toISOString().slice(0, 10),
  expectedDate: "",
  shippingCost: "",
  weight: "",
  status: "Pending",
  paymentStatus: "Paid",
  note: "",
};

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] font-medium text-gray-500">{title}</p>
          <h3 className="mt-1 text-[23px] font-bold text-gray-800">
            {value}
          </h3>
          {subtitle && (
            <p className="mt-1 text-[10px] text-gray-400">{subtitle}</p>
          )}
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
        status
      )}`}
    >
      {status}
    </span>
  );
}

function ActionButton({ icon: Icon, color, onClick, title }) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={`flex h-7 w-7 items-center justify-center rounded-md transition hover:opacity-80 ${color}`}
    >
      <Icon size={13} />
    </button>
  );
}

function Modal({ title, subtitle, onClose, children, width = "max-w-2xl" }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px]">
      <div className={`max-h-[92vh] w-full ${width} overflow-hidden rounded-xl bg-white shadow-2xl`}>
        <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="text-[17px] font-bold text-gray-800">{title}</h2>
            {subtitle && (
              <p className="mt-1 text-[11px] text-gray-500">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"
          >
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(92vh-75px)] overflow-y-auto p-5">
          {children}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, required }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded-lg border border-[#dce1e8] bg-white px-3 py-2 text-[12px] text-gray-700 outline-none transition focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100";

function Detail({ label, value }) {
  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
      <p className="text-[10px] font-medium text-gray-400">{label}</p>
      <p className="mt-1 break-words text-[12px] font-semibold text-gray-700">
        {value || "-"}
      </p>
    </div>
  );
}

export default function Shipping() {
  const [shipments, setShipments] = useState(() =>
    readStorage(SHIPPING_KEY, initialShipments)
  );

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [courierFilter, setCourierFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [deleteId, setDeleteId] = useState(null);

  const [orderOptions, setOrderOptions] = useState([]);

  useEffect(() => {
    saveStorage(SHIPPING_KEY, shipments);
  }, [shipments]);

  useEffect(() => {
    const orders = readStorage(ORDERS_KEY, []);
    setOrderOptions(Array.isArray(orders) ? orders : []);
  }, []);

  const stats = useMemo(() => {
    const total = shipments.length;
    const pending = shipments.filter((s) => s.status === "Pending").length;
    const shipped = shipments.filter((s) =>
      ["Shipped", "In Transit", "Out for Delivery"].includes(s.status)
    ).length;
    const delivered = shipments.filter((s) => s.status === "Delivered").length;
    const totalCost = shipments.reduce(
      (sum, s) => sum + Number(s.shippingCost || 0),
      0
    );

    return { total, pending, shipped, delivered, totalCost };
  }, [shipments]);

  const filteredShipments = useMemo(() => {
    return shipments.filter((item) => {
      const text = search.toLowerCase();

      const matchesSearch =
        !text ||
        [
          item.id,
          item.orderId,
          item.customer,
          item.email,
          item.phone,
          item.trackingId,
          item.courier,
        ].some((value) => String(value || "").toLowerCase().includes(text));

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesCourier =
        courierFilter === "All" || item.courier === courierFilter;

      const matchesDate =
        !dateFilter || item.shippingDate === dateFilter;

      return matchesSearch && matchesStatus && matchesCourier && matchesDate;
    });
  }, [shipments, search, statusFilter, courierFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredShipments.length / ITEMS_PER_PAGE)
  );

  const paginatedShipments = filteredShipments.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, courierFilter, dateFilter]);

  const openAdd = () => {
    setSelected(null);
    setForm(emptyForm);
    setErrors({});
    setModal("add");
  };

  const openEdit = (item) => {
    setSelected(item);
    setForm({
      ...emptyForm,
      ...item,
      shippingCost: String(item.shippingCost ?? ""),
    });
    setErrors({});
    setModal("edit");
  };

  const openView = (item) => {
    setSelected(item);
    setModal("view");
  };

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleOrderSelect = (orderId) => {
    const order = orderOptions.find(
      (item) => String(item.id || item.orderId) === String(orderId)
    );

    if (!order) {
      updateField("orderId", orderId);
      return;
    }

    setForm((prev) => ({
      ...prev,
      orderId,
      customer: order.customer || order.customerName || prev.customer,
      email: order.email || prev.email,
      phone: order.phone || prev.phone,
      address: order.address || order.shippingAddress || prev.address,
    }));
  };

  const validateForm = () => {
    const next = {};

    if (!form.orderId.trim()) next.orderId = "Order ID is required";
    if (!form.customer.trim()) next.customer = "Customer name is required";
    if (!form.phone.trim()) next.phone = "Phone number is required";
    if (!form.address.trim()) next.address = "Delivery address is required";
    if (!form.courier) next.courier = "Select courier";
    if (!form.shippingDate) next.shippingDate = "Shipping date is required";
    if (!form.expectedDate) next.expectedDate = "Expected date is required";
    if (Number(form.shippingCost) < 0 || form.shippingCost === "") {
      next.shippingCost = "Enter valid shipping cost";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const now = new Date().toISOString().slice(0, 10);

    if (modal === "add") {
      const newShipment = {
        ...form,
        id: `SHP-${Date.now().toString().slice(-6)}`,
        shippingCost: Number(form.shippingCost),
        deliveryDate: "",
        createdAt: now,
      };

      setShipments((prev) => [newShipment, ...prev]);
    } else if (modal === "edit" && selected) {
      setShipments((prev) =>
        prev.map((item) =>
          item.id === selected.id
            ? { ...item, ...form, shippingCost: Number(form.shippingCost) }
            : item
        )
      );
    }

    setModal("");
    setSelected(null);
  };

  const updateStatus = (shipment, newStatus) => {
    setShipments((prev) =>
      prev.map((item) =>
        item.id === shipment.id
          ? {
              ...item,
              status: newStatus,
              deliveryDate:
                newStatus === "Delivered"
                  ? new Date().toISOString().slice(0, 10)
                  : item.deliveryDate,
            }
          : item
      )
    );

    setSelected((prev) =>
      prev?.id === shipment.id
        ? {
            ...prev,
            status: newStatus,
            deliveryDate:
              newStatus === "Delivered"
                ? new Date().toISOString().slice(0, 10)
                : prev.deliveryDate,
          }
        : prev
    );
  };

  const handleDelete = () => {
    setShipments((prev) => prev.filter((item) => item.id !== deleteId));
    setDeleteId(null);
    setModal("");
  };

  const exportCSV = () => {
    const headers = [
      "Shipment ID",
      "Order ID",
      "Customer",
      "Phone",
      "Courier",
      "Tracking ID",
      "Shipping Date",
      "Expected Date",
      "Delivery Date",
      "Shipping Cost",
      "Status",
    ];

    const rows = filteredShipments.map((item) => [
      item.id,
      item.orderId,
      item.customer,
      item.phone,
      item.courier,
      item.trackingId,
      item.shippingDate,
      item.expectedDate,
      item.deliveryDate,
      item.shippingCost,
      item.status,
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
    link.download = "packmate-shipping.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setCourierFilter("All");
    setDateFilter("");
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-3 sm:p-5">
      {/* PAGE HEADER */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-[#F0783C]">
              <Truck size={19} />
            </div>
            <div>
              <h1 className="text-[21px] font-bold text-gray-800">
                Shipping Management
              </h1>
              <p className="mt-0.5 text-[11px] text-gray-500">
                Manage shipments, courier partners and delivery tracking
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-lg border border-[#dce1e8] bg-white px-3 py-2 text-[11px] font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            <Download size={14} />
            Export CSV
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[11px] font-semibold text-white shadow-sm transition hover:bg-[#e66a2e]"
          >
            <Plus size={15} />
            Add Shipment
          </button>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Shipments"
          value={stats.total}
          icon={Package}
          color="bg-orange-100 text-orange-600"
          subtitle="All shipment records"
        />
        <StatCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="bg-yellow-100 text-yellow-600"
          subtitle="Waiting for dispatch"
        />
        <StatCard
          title="In Transit"
          value={stats.shipped}
          icon={Truck}
          color="bg-purple-100 text-purple-600"
          subtitle="Currently on the way"
        />
        <StatCard
          title="Delivered"
          value={stats.delivered}
          icon={CheckCircle2}
          color="bg-emerald-100 text-emerald-600"
          subtitle="Successfully delivered"
        />
      </div>

      {/* SHIPPING COST */}
      <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-orange-100 bg-gradient-to-r from-orange-50 to-white p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-100 text-[#F0783C]">
            <IndianRupee size={20} />
          </div>
          <div>
            <p className="text-[11px] font-medium text-gray-500">
              Total Shipping Cost
            </p>
            <h3 className="mt-0.5 text-[21px] font-bold text-gray-800">
              {currency(stats.totalCost)}
            </h3>
          </div>
        </div>
        <p className="text-[10px] text-gray-500">
          Combined shipping charges of all recorded shipments
        </p>
      </div>

      {/* FILTERS */}
      <div className="mb-4 rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <Filter size={14} className="text-[#F0783C]" />
          <h3 className="text-[12px] font-bold text-gray-700">
            Search & Filters
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <div className="relative xl:col-span-2">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search shipment, order, customer, tracking..."
              className={`${inputClass} pl-9`}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="All">All Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>

          <select
            value={courierFilter}
            onChange={(e) => setCourierFilter(e.target.value)}
            className={inputClass}
          >
            <option value="All">All Couriers</option>
            {COURIERS.map((courier) => (
              <option key={courier} value={courier}>
                {courier}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={inputClass}
          />
        </div>

        {(search || statusFilter !== "All" || courierFilter !== "All" || dateFilter) && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="flex items-center gap-1 text-[11px] font-semibold text-[#F0783C] hover:underline"
            >
              <RefreshCw size={12} />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#e5e9f0] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-[13px] font-bold text-gray-800">
              Shipment List
            </h3>
            <p className="mt-0.5 text-[10px] text-gray-400">
              View and manage all customer shipments
            </p>
          </div>
          <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-[10px] font-semibold text-[#F0783C]">
            {filteredShipments.length} Shipments
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3] text-[10px] font-bold uppercase tracking-wide text-gray-600">
                <th className="border border-[#dce1e8] px-4 py-3">Shipment</th>
                <th className="border border-[#dce1e8] px-4 py-3">Order ID</th>
                <th className="border border-[#dce1e8] px-4 py-3">Customer</th>
                <th className="border border-[#dce1e8] px-4 py-3">Courier</th>
                <th className="border border-[#dce1e8] px-4 py-3">Tracking ID</th>
                <th className="border border-[#dce1e8] px-4 py-3">Shipping Date</th>
                <th className="border border-[#dce1e8] px-4 py-3">Expected Date</th>
                <th className="border border-[#dce1e8] px-4 py-3">Status</th>
                <th className="border border-[#dce1e8] px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedShipments.length > 0 ? (
                paginatedShipments.map((item) => (
                  <tr
                    key={item.id}
                    className="text-[11px] text-gray-600 transition hover:bg-[#f7f9fc]"
                  >
                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <p className="font-bold text-gray-800">{item.id}</p>
                      <p className="mt-1 text-[10px] text-gray-400">
                        {item.weight || "-"}
                      </p>
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <span className="font-semibold text-[#F0783C]">
                        {item.orderId}
                      </span>
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <p className="font-semibold text-gray-700">
                        {item.customer}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-400">
                        {item.phone}
                      </p>
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <p className="font-semibold text-gray-700">
                        {item.courier}
                      </p>
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <p className="font-medium text-gray-700">
                        {item.trackingId || "-"}
                      </p>
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      {formatDate(item.shippingDate)}
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      {formatDate(item.expectedDate)}
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>

                    <td className="border border-[#e5e9f0] px-4 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <ActionButton
                          icon={Eye}
                          title="View Shipment"
                          color="bg-cyan-50 text-cyan-600"
                          onClick={() => openView(item)}
                        />
                        <ActionButton
                          icon={Edit}
                          title="Edit Shipment"
                          color="bg-orange-50 text-orange-600"
                          onClick={() => openEdit(item)}
                        />
                        <ActionButton
                          icon={Trash2}
                          title="Delete Shipment"
                          color="bg-red-50 text-red-600"
                          onClick={() => {
                            setDeleteId(item.id);
                            setModal("delete");
                          }}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="px-4 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      <Truck size={22} />
                    </div>
                    <h3 className="mt-3 text-[13px] font-bold text-gray-700">
                      No Shipments Found
                    </h3>
                    <p className="mt-1 text-[11px] text-gray-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-[10px] text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">
              {filteredShipments.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" - "}
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredShipments.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {filteredShipments.length}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft size={14} />
            </button>

            {Array.from({ length: totalPages }, (_, index) => index + 1).map(
              (page) => (
                <button
                  type="button"
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-7 min-w-7 rounded-md px-2 text-[10px] font-semibold ${
                    currentPage === page
                      ? "bg-[#F0783C] text-white"
                      : "border border-gray-200 text-gray-600 hover:bg-gray-50"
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
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {(modal === "add" || modal === "edit") && (
        <Modal
          title={modal === "add" ? "Add New Shipment" : "Edit Shipment"}
          subtitle="Enter shipment and delivery information"
          onClose={() => setModal("")}
          width="max-w-3xl"
        >
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <h3 className="mb-3 flex items-center gap-2 text-[12px] font-bold text-gray-700">
                <Package size={15} className="text-[#F0783C]" />
                Order & Customer Details
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Order ID" required>
                  {orderOptions.length > 0 ? (
                    <select
                      value={form.orderId}
                      onChange={(e) => handleOrderSelect(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">Select Order</option>
                      {orderOptions.map((order, index) => {
                        const id = order.id || order.orderId;
                        return (
                          <option key={id || index} value={id}>
                            {id}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <input
                      value={form.orderId}
                      onChange={(e) => updateField("orderId", e.target.value)}
                      placeholder="Enter order ID"
                      className={inputClass}
                    />
                  )}
                  {errors.orderId && (
                    <p className="mt-1 text-[10px] text-red-500">{errors.orderId}</p>
                  )}
                </Field>

                <Field label="Customer Name" required>
                  <input
                    value={form.customer}
                    onChange={(e) => updateField("customer", e.target.value)}
                    placeholder="Customer name"
                    className={inputClass}
                  />
                  {errors.customer && (
                    <p className="mt-1 text-[10px] text-red-500">{errors.customer}</p>
                  )}
                </Field>

                <Field label="Email Address">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="customer@email.com"
                    className={inputClass}
                  />
                </Field>

                <Field label="Phone Number" required>
                  <input
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="Phone number"
                    className={inputClass}
                  />
                  {errors.phone && (
                    <p className="mt-1 text-[10px] text-red-500">{errors.phone}</p>
                  )}
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Delivery Address" required>
                    <textarea
                      rows="2"
                      value={form.address}
                      onChange={(e) => updateField("address", e.target.value)}
                      placeholder="Full delivery address"
                      className={inputClass}
                    />
                    {errors.address && (
                      <p className="mt-1 text-[10px] text-red-500">{errors.address}</p>
                    )}
                  </Field>
                </div>
              </div>
            </div>

            <div className="mb-4 border-t border-gray-100 pt-4">
              <h3 className="mb-3 flex items-center gap-2 text-[12px] font-bold text-gray-700">
                <Truck size={15} className="text-[#F0783C]" />
                Courier & Tracking Details
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Field label="Courier Partner" required>
                  <select
                    value={form.courier}
                    onChange={(e) => updateField("courier", e.target.value)}
                    className={inputClass}
                  >
                    {COURIERS.map((courier) => (
                      <option key={courier} value={courier}>
                        {courier}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Tracking ID">
                  <input
                    value={form.trackingId}
                    onChange={(e) => updateField("trackingId", e.target.value)}
                    placeholder="Enter tracking ID"
                    className={inputClass}
                  />
                </Field>

                <Field label="Shipping Date" required>
                  <input
                    type="date"
                    value={form.shippingDate}
                    onChange={(e) => updateField("shippingDate", e.target.value)}
                    className={inputClass}
                  />
                  {errors.shippingDate && (
                    <p className="mt-1 text-[10px] text-red-500">{errors.shippingDate}</p>
                  )}
                </Field>

                <Field label="Expected Delivery Date" required>
                  <input
                    type="date"
                    value={form.expectedDate}
                    onChange={(e) => updateField("expectedDate", e.target.value)}
                    className={inputClass}
                  />
                  {errors.expectedDate && (
                    <p className="mt-1 text-[10px] text-red-500">{errors.expectedDate}</p>
                  )}
                </Field>

                <Field label="Shipping Cost (₹)" required>
                  <input
                    type="number"
                    min="0"
                    value={form.shippingCost}
                    onChange={(e) => updateField("shippingCost", e.target.value)}
                    placeholder="Enter shipping cost"
                    className={inputClass}
                  />
                  {errors.shippingCost && (
                    <p className="mt-1 text-[10px] text-red-500">{errors.shippingCost}</p>
                  )}
                </Field>

                <Field label="Package Weight">
                  <input
                    value={form.weight}
                    onChange={(e) => updateField("weight", e.target.value)}
                    placeholder="e.g. 2 kg"
                    className={inputClass}
                  />
                </Field>

                <Field label="Shipment Status">
                  <select
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                    className={inputClass}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Payment Status">
                  <select
                    value={form.paymentStatus}
                    onChange={(e) => updateField("paymentStatus", e.target.value)}
                    className={inputClass}
                  >
                    <option value="Paid">Paid</option>
                    <option value="Pending">Pending</option>
                    <option value="COD">Cash on Delivery</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Shipping Note">
                    <textarea
                      rows="2"
                      value={form.note}
                      onChange={(e) => updateField("note", e.target.value)}
                      placeholder="Additional shipping instructions..."
                      className={inputClass}
                    />
                  </Field>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setModal("")}
                className="rounded-lg border border-gray-200 px-4 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#F0783C] px-5 py-2 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
              >
                {modal === "add" ? "Create Shipment" : "Save Changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* VIEW MODAL */}
      {modal === "view" && selected && (
        <Modal
          title="Shipment Details"
          subtitle={`Shipment ID: ${selected.id}`}
          onClose={() => setModal("")}
          width="max-w-3xl"
        >
          <div className="mb-4 flex flex-col justify-between gap-3 rounded-xl bg-orange-50 p-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-medium text-gray-500">Current Status</p>
              <div className="mt-2">
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <div className="sm:text-right">
              <p className="text-[10px] text-gray-500">Tracking ID</p>
              <p className="mt-1 text-[13px] font-bold text-gray-800">
                {selected.trackingId || "Not assigned"}
              </p>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Detail label="Shipment ID" value={selected.id} />
            <Detail label="Order ID" value={selected.orderId} />
            <Detail label="Customer" value={selected.customer} />
            <Detail label="Email" value={selected.email} />
            <Detail label="Phone" value={selected.phone} />
            <Detail label="Courier Partner" value={selected.courier} />
            <Detail label="Shipping Date" value={formatDate(selected.shippingDate)} />
            <Detail label="Expected Delivery" value={formatDate(selected.expectedDate)} />
            <Detail label="Delivery Date" value={formatDate(selected.deliveryDate)} />
            <Detail label="Shipping Cost" value={currency(selected.shippingCost)} />
            <Detail label="Package Weight" value={selected.weight} />
            <Detail label="Payment Status" value={selected.paymentStatus} />
          </div>

          <div className="mb-4 rounded-lg border border-gray-100 p-3">
            <div className="mb-2 flex items-center gap-2 text-[11px] font-bold text-gray-700">
              <MapPin size={14} className="text-[#F0783C]" />
              Delivery Address
            </div>
            <p className="text-[12px] text-gray-600">{selected.address || "-"}</p>
          </div>

          {selected.note && (
            <div className="mb-4 rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-[10px] font-semibold text-gray-500">Shipping Note</p>
              <p className="mt-1 text-[12px] text-gray-700">{selected.note}</p>
            </div>
          )}

          <div className="border-t border-gray-100 pt-4">
            <div className="mb-2 flex items-center gap-2">
              <RefreshCw size={14} className="text-[#F0783C]" />
              <h3 className="text-[12px] font-bold text-gray-700">
                Update Shipment Status
              </h3>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={selected.status}
                onChange={(e) => updateStatus(selected, e.target.value)}
                className={inputClass}
              >
                {STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setModal("");
                  openEdit(selected);
                }}
                className="whitespace-nowrap rounded-lg bg-[#F0783C] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
              >
                Edit Shipment
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* DELETE CONFIRMATION */}
      {modal === "delete" && (
        <Modal
          title="Delete Shipment"
          subtitle="This action cannot be undone."
          onClose={() => {
            setModal("");
            setDeleteId(null);
          }}
          width="max-w-md"
        >
          <div className="py-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={24} />
            </div>
            <h3 className="mt-3 text-[14px] font-bold text-gray-800">
              Are you sure?
            </h3>
            <p className="mt-2 text-[11px] text-gray-500">
              Do you really want to delete this shipment record?
            </p>
          </div>

          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                setModal("");
                setDeleteId(null);
              }}
              className="rounded-lg border border-gray-200 px-5 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="rounded-lg bg-red-500 px-5 py-2 text-[11px] font-semibold text-white hover:bg-red-600"
            >
              Delete Shipment
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
