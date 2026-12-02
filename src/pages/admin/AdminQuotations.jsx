
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Edit,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  IndianRupee,
  UserRound,
  CalendarDays,
  Package,
  Mail,
  Phone,
  MessageSquare,
  Save,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "packmate_quotations";
const ITEMS_PER_PAGE = 8;

const initialQuotations = [
  {
    id: "QT-1001",
    customer: "Rahul Sharma",
    email: "rahul@gmail.com",
    phone: "9876543210",
    company: "Rahul Enterprises",
    date: "2026-11-20",
    validUntil: "2026-12-05",
    status: "Pending",
    items: [
      { name: "Corrugated Box", quantity: 500, regularPrice: 25, expectedPrice: 20 },
      { name: "Bubble Wrap", quantity: 200, regularPrice: 15, expectedPrice: 12 },
    ],
    customerMessage: "Need bulk packaging material for our business.",
    quotedPrice: 0,
    adminNote: "",
  },
  {
    id: "QT-1002",
    customer: "Amit Verma",
    email: "amit@gmail.com",
    phone: "9876501234",
    company: "AV Traders",
    date: "2026-11-19",
    validUntil: "2026-12-02",
    status: "Sent",
    items: [
      { name: "Shipping Carton", quantity: 1000, regularPrice: 35, expectedPrice: 28 },
    ],
    customerMessage: "Please share your best bulk price.",
    quotedPrice: 30000,
    adminNote: "Special bulk pricing applied.",
  },
  {
    id: "QT-1003",
    customer: "Priya Singh",
    email: "priya@gmail.com",
    phone: "9876512345",
    company: "PS Retail",
    date: "2026-11-18",
    validUntil: "2026-12-01",
    status: "Approved",
    items: [
      { name: "Kraft Paper Box", quantity: 300, regularPrice: 40, expectedPrice: 35 },
      { name: "Paper Tape", quantity: 100, regularPrice: 20, expectedPrice: 15 },
    ],
    customerMessage: "Need quotation for monthly supply.",
    quotedPrice: 13500,
    adminNote: "Customer approved the quotation.",
  },
  {
    id: "QT-1004",
    customer: "Vikas Gupta",
    email: "vikas@gmail.com",
    phone: "9876523456",
    company: "VG Solutions",
    date: "2026-11-17",
    validUntil: "2026-11-30",
    status: "Rejected",
    items: [
      { name: "Mailer Bags", quantity: 200, regularPrice: 18, expectedPrice: 12 },
    ],
    customerMessage: "Looking for a low-cost option.",
    quotedPrice: 3500,
    adminNote: "Customer did not accept the quoted price.",
  },
  {
    id: "QT-1005",
    customer: "Neha Agarwal",
    email: "neha@gmail.com",
    phone: "9876534567",
    company: "Neha Store",
    date: "2026-11-16",
    validUntil: "2026-12-10",
    status: "Pending",
    items: [
      { name: "Gift Packaging Box", quantity: 150, regularPrice: 60, expectedPrice: 50 },
    ],
    customerMessage: "Please provide customized packaging rates.",
    quotedPrice: 0,
    adminNote: "",
  },
  {
    id: "QT-1006",
    customer: "Rohit Mehta",
    email: "rohit@gmail.com",
    phone: "9876545678",
    company: "RM Industries",
    date: "2026-11-15",
    validUntil: "2026-11-28",
    status: "Sent",
    items: [
      { name: "Corrugated Box", quantity: 2000, regularPrice: 25, expectedPrice: 19 },
    ],
    customerMessage: "Need a quotation for 2000 boxes.",
    quotedPrice: 42000,
    adminNote: "Quotation shared with customer.",
  },
  {
    id: "QT-1007",
    customer: "Karan Malhotra",
    email: "karan@gmail.com",
    phone: "9876546789",
    company: "KM Packaging",
    date: "2026-11-14",
    validUntil: "2026-11-27",
    status: "Approved",
    items: [
      { name: "Bubble Wrap", quantity: 800, regularPrice: 15, expectedPrice: 12 },
    ],
    customerMessage: "Please send the final quotation.",
    quotedPrice: 10000,
    adminNote: "Approved by customer.",
  },
  {
    id: "QT-1008",
    customer: "Sneha Jain",
    email: "sneha@gmail.com",
    phone: "9876547890",
    company: "SJ Enterprises",
    date: "2026-11-13",
    validUntil: "2026-11-26",
    status: "Expired",
    items: [
      { name: "Shipping Carton", quantity: 400, regularPrice: 35, expectedPrice: 30 },
    ],
    customerMessage: "Please share bulk rates.",
    quotedPrice: 12000,
    adminNote: "Quotation validity expired.",
  },
  {
    id: "QT-1009",
    customer: "Ankit Kumar",
    email: "ankit@gmail.com",
    phone: "9876548901",
    company: "AK Distributors",
    date: "2026-11-12",
    validUntil: "2026-11-25",
    status: "Pending",
    items: [
      { name: "Kraft Paper Box", quantity: 600, regularPrice: 40, expectedPrice: 32 },
    ],
    customerMessage: "Need a quotation for wholesale purchase.",
    quotedPrice: 0,
    adminNote: "",
  },
];

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    Sent: "bg-blue-50 text-blue-700 border-blue-200",
    Approved: "bg-cyan-50 text-cyan-700 border-cyan-200",
    Rejected: "bg-red-50 text-red-600 border-red-200",
    Expired: "bg-gray-100 text-gray-600 border-gray-200",
  };

  return styles[status] || styles.Pending;
};

const getItemTotal = (items = []) =>
  items.reduce(
    (total, item) =>
      total + Number(item.quantity || 0) * Number(item.regularPrice || 0),
    0
  );

export default function AdminQuotations() {
  const [quotations, setQuotations] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialQuotations;
    } catch {
      return initialQuotations;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [viewQuotation, setViewQuotation] = useState(null);
  const [editQuotation, setEditQuotation] = useState(null);
  const [deleteQuotation, setDeleteQuotation] = useState(null);

  const [formData, setFormData] = useState({
    quotedPrice: "",
    status: "Sent",
    validUntil: "",
    adminNote: "",
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quotations));
  }, [quotations]);

  const stats = useMemo(() => {
    return {
      total: quotations.length,
      pending: quotations.filter((q) => q.status === "Pending").length,
      sent: quotations.filter((q) => q.status === "Sent").length,
      approved: quotations.filter((q) => q.status === "Approved").length,
      rejected: quotations.filter((q) => q.status === "Rejected").length,
    };
  }, [quotations]);

  const filteredQuotations = useMemo(() => {
    return quotations.filter((q) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        q.id?.toLowerCase().includes(searchText) ||
        q.customer?.toLowerCase().includes(searchText) ||
        q.email?.toLowerCase().includes(searchText) ||
        q.company?.toLowerCase().includes(searchText) ||
        q.phone?.includes(search);

      const matchesStatus =
        statusFilter === "All" || q.status === statusFilter;

      const matchesDate =
        dateFilter === "All" ||
        (dateFilter === "Today" &&
          q.date === new Date().toISOString().slice(0, 10)) ||
        (dateFilter === "Last 7 Days" &&
          new Date(q.date) >=
            new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) ||
        (dateFilter === "Last 30 Days" &&
          new Date(q.date) >=
            new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [quotations, search, statusFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredQuotations.length / ITEMS_PER_PAGE)
  );

  const paginatedQuotations = filteredQuotations.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, dateFilter]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const openEditModal = (quotation) => {
    setEditQuotation(quotation);
    setFormData({
      quotedPrice: quotation.quotedPrice || "",
      status: quotation.status === "Pending" ? "Sent" : quotation.status,
      validUntil: quotation.validUntil || "",
      adminNote: quotation.adminNote || "",
    });
  };

  const handleUpdate = (e) => {
    e.preventDefault();

    const price = Number(formData.quotedPrice);

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid quoted price.");
      return;
    }

    if (!formData.validUntil) {
      alert("Please select quotation validity date.");
      return;
    }

    setQuotations((prev) =>
      prev.map((q) =>
        q.id === editQuotation.id
          ? {
              ...q,
              quotedPrice: price,
              status: formData.status,
              validUntil: formData.validUntil,
              adminNote: formData.adminNote.trim(),
            }
          : q
      )
    );

    setEditQuotation(null);
  };

  const handleDelete = () => {
    if (!deleteQuotation) return;

    setQuotations((prev) =>
      prev.filter((q) => q.id !== deleteQuotation.id)
    );

    setDeleteQuotation(null);
    setViewQuotation(null);
  };

  const exportCSV = () => {
    const headers = [
      "Quotation ID",
      "Customer",
      "Email",
      "Phone",
      "Company",
      "Date",
      "Items",
      "Quantity",
      "Regular Total",
      "Quoted Price",
      "Status",
      "Valid Until",
    ];

    const rows = filteredQuotations.map((q) => {
      const quantity = q.items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

      return [
        q.id,
        q.customer,
        q.email,
        q.phone,
        q.company,
        q.date,
        q.items.map((item) => item.name).join("; "),
        quantity,
        getItemTotal(q.items),
        q.quotedPrice,
        q.status,
        q.validUntil,
      ];
    });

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
    link.download = "packmate-quotations.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const statCards = [
    {
      label: "Total Quotations",
      value: stats.total,
      icon: FileText,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Pending Requests",
      value: stats.pending,
      icon: Clock,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      label: "Quotation Sent",
      value: stats.sent,
      icon: Send,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Approved",
      value: stats.approved,
      icon: CheckCircle2,
      color: "bg-cyan-50 text-cyan-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7fb]  text-gray-800">
      {/* Page Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-gray-800">
            Quotations Management
          </h1>
          <p className="mt-1 text-[13px] text-gray-500">
            Manage customer quotation requests and pricing.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-[13px] font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
        >
          <Download size={16} />
          Export CSV
        </button>
      </div>

      {/* Stats */}
      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-[#e4e8ef] bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-gray-500">
                    {card.label}
                  </p>
                  <h2 className="mt-1 text-[22px] font-bold text-gray-800">
                    {card.value}
                  </h2>
                </div>

                <div className={`rounded-lg p-2.5 ${card.color}`}>
                  <Icon size={19} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="mb-4 flex flex-col gap-3 rounded-xl border border-[#e4e8ef] bg-white p-3 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search quotation, customer, email, company..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 text-[13px] outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <Filter
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 w-full min-w-[145px] appearance-none rounded-lg border border-gray-200 bg-white pl-9 pr-8 text-[13px] outline-none focus:border-orange-400"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Sent">Sent</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="Expired">Expired</option>
            </select>
          </div>

          <div className="relative">
            <CalendarDays
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-10 w-full min-w-[145px] appearance-none rounded-lg border border-gray-200 bg-white pl-9 pr-8 text-[13px] outline-none focus:border-orange-400"
            >
              <option value="All">All Dates</option>
              <option value="Today">Today</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-[#dce1e8] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3]">
                {[
                  "Quotation ID",
                  "Customer",
                  "Request Date",
                  "Items",
                  "Regular Amount",
                  "Quoted Price",
                  "Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="border border-[#dce1e8] px-3 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paginatedQuotations.length > 0 ? (
                paginatedQuotations.map((q) => (
                  <tr
                    key={q.id}
                    className="transition hover:bg-[#f7f9fc]"
                  >
                    <td className="border border-[#dce1e8] px-3 py-3">
                      <span className="text-[12px] font-bold text-orange-600">
                        {q.id}
                      </span>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <p className="text-[13px] font-semibold text-gray-800">
                        {q.customer}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {q.company || q.email}
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] text-gray-600">
                      {q.date}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <p className="text-[13px] font-semibold text-gray-700">
                        {q.items.length} Products
                      </p>
                      <p className="text-[11px] text-gray-500">
                        {q.items.reduce(
                          (sum, item) => sum + Number(item.quantity || 0),
                          0
                        )}{" "}
                        Units
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-medium text-gray-700">
                      {formatPrice(getItemTotal(q.items))}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-bold text-gray-800">
                      {q.quotedPrice > 0
                        ? formatPrice(q.quotedPrice)
                        : "—"}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                          q.status
                        )}`}
                      >
                        {q.status}
                      </span>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setViewQuotation(q)}
                          title="View"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-cyan-50 text-cyan-600 transition hover:bg-cyan-100"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          onClick={() => openEditModal(q)}
                          title="Edit quotation"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-50 text-orange-600 transition hover:bg-orange-100"
                        >
                          <Edit size={15} />
                        </button>

                        <button
                          onClick={() => setDeleteQuotation(q)}
                          title="Delete"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-500 transition hover:bg-red-100"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="8"
                    className="border border-[#dce1e8] px-4 py-14 text-center"
                  >
                    <FileText
                      size={34}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="text-[14px] font-semibold text-gray-600">
                      No Quotations Found
                    </p>
                    <p className="mt-1 text-[12px] text-gray-400">
                      Try changing your search or filters.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-[#dce1e8] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-gray-500">
            Showing{" "}
            <span className="font-semibold text-gray-700">
              {filteredQuotations.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" - "}
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredQuotations.length
              )}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {filteredQuotations.length}
            </span>{" "}
            entries
          </p>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-8 min-w-8 rounded-md px-2 text-[12px] font-semibold ${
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
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* View Quotation Modal */}
      {viewQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-[17px] font-bold text-gray-800">
                  Quotation Details
                </h2>
                <p className="mt-0.5 text-[12px] text-gray-500">
                  {viewQuotation.id}
                </p>
              </div>

              <button
                onClick={() => setViewQuotation(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-3 flex items-center gap-2 text-orange-600">
                    <UserRound size={17} />
                    <h3 className="text-[13px] font-bold text-gray-800">
                      Customer Information
                    </h3>
                  </div>

                  <p className="text-[14px] font-semibold text-gray-800">
                    {viewQuotation.customer}
                  </p>
                  <p className="mt-1 text-[12px] text-gray-500">
                    {viewQuotation.company}
                  </p>

                  <div className="mt-3 space-y-2 text-[12px] text-gray-600">
                    <p className="flex items-center gap-2">
                      <Mail size={14} />
                      {viewQuotation.email}
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone size={14} />
                      {viewQuotation.phone}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <div className="mb-3 flex items-center gap-2 text-orange-600">
                    <FileText size={17} />
                    <h3 className="text-[13px] font-bold text-gray-800">
                      Quotation Information
                    </h3>
                  </div>

                  <div className="space-y-2 text-[12px]">
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Request Date</span>
                      <span className="font-semibold">{viewQuotation.date}</span>
                    </p>
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Valid Until</span>
                      <span className="font-semibold">
                        {viewQuotation.validUntil}
                      </span>
                    </p>
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Status</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusStyle(
                          viewQuotation.status
                        )}`}
                      >
                        {viewQuotation.status}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Products */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-gray-800">
                  <Package size={17} className="text-orange-500" />
                  Requested Products
                </h3>

                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full min-w-[550px] border-collapse text-left">
                    <thead className="bg-[#edf0f3]">
                      <tr>
                        {["Product", "Quantity", "Regular Price", "Expected Price", "Total"].map(
                          (heading) => (
                            <th
                              key={heading}
                              className="border border-gray-200 px-3 py-2.5 text-[11px] font-bold text-gray-600"
                            >
                              {heading}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody>
                      {viewQuotation.items.map((item, index) => (
                        <tr key={index}>
                          <td className="border border-gray-200 px-3 py-2.5 text-[12px] font-medium">
                            {item.name}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-[12px]">
                            {item.quantity}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-[12px]">
                            {formatPrice(item.regularPrice)}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-[12px]">
                            {formatPrice(item.expectedPrice)}
                          </td>
                          <td className="border border-gray-200 px-3 py-2.5 text-[12px] font-semibold">
                            {formatPrice(item.quantity * item.regularPrice)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Message and Pricing */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="mb-2 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                    <MessageSquare size={16} className="text-orange-500" />
                    Customer Message
                  </h3>
                  <p className="text-[12px] leading-5 text-gray-600">
                    {viewQuotation.customerMessage || "No message provided."}
                  </p>

                  <h3 className="mb-2 mt-4 text-[13px] font-bold text-gray-800">
                    Admin Note
                  </h3>
                  <p className="text-[12px] leading-5 text-gray-600">
                    {viewQuotation.adminNote || "No admin note added."}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="mb-3 text-[13px] font-bold text-gray-800">
                    Price Summary
                  </h3>

                  <div className="space-y-3 text-[12px]">
                    <div className="flex justify-between text-gray-500">
                      <span>Regular Amount</span>
                      <span className="font-semibold text-gray-700">
                        {formatPrice(getItemTotal(viewQuotation.items))}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-100 pt-3">
                      <span className="font-semibold text-gray-700">
                        Quoted Amount
                      </span>
                      <span className="text-[17px] font-bold text-orange-600">
                        {viewQuotation.quotedPrice > 0
                          ? formatPrice(viewQuotation.quotedPrice)
                          : "Not quoted"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  onClick={() => setViewQuotation(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    openEditModal(viewQuotation);
                    setViewQuotation(null);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
                >
                  <Edit size={14} />
                  Update Quotation
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit / Respond Modal */}
      {editQuotation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-[17px] font-bold text-gray-800">
                  Update Quotation
                </h2>
                <p className="mt-0.5 text-[12px] text-gray-500">
                  {editQuotation.id} · {editQuotation.customer}
                </p>
              </div>

              <button
                onClick={() => setEditQuotation(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 p-5">
              <div className="rounded-lg bg-orange-50 p-3">
                <p className="text-[11px] font-medium text-orange-700">
                  Regular Product Amount
                </p>
                <p className="mt-1 text-[20px] font-bold text-orange-700">
                  {formatPrice(getItemTotal(editQuotation.items))}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Admin Quoted Price (₹) *
                </label>
                <div className="relative">
                  <IndianRupee
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={formData.quotedPrice}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        quotedPrice: e.target.value,
                      })
                    }
                    placeholder="Enter final quoted price"
                    className="h-10 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[13px] outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Quotation Status *
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-[13px] outline-none focus:border-orange-400"
                >
                  <option value="Sent">Sent</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                  <option value="Expired">Expired</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Valid Until *
                </label>
                <input
                  type="date"
                  required
                  value={formData.validUntil}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      validUntil: e.target.value,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-[13px] outline-none focus:border-orange-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Admin Note
                </label>
                <textarea
                  rows="3"
                  value={formData.adminNote}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      adminNote: e.target.value,
                    })
                  }
                  placeholder="Write internal note or customer response..."
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-orange-400"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditQuotation(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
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
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteQuotation && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={24} />
            </div>

            <h3 className="text-center text-[16px] font-bold text-gray-800">
              Delete Quotation?
            </h3>

            <p className="mt-2 text-center text-[12px] leading-5 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-700">
                {deleteQuotation.id}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-center gap-2">
              <button
                onClick={() => setDeleteQuotation(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDelete}
                className="rounded-lg bg-red-500 px-4 py-2 text-[12px] font-semibold text-white hover:bg-red-600"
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
