import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  Clock,
  IndianRupee,
  UserRound,
  CalendarDays,
  Mail,
  Phone,
  Save,
  AlertCircle,
  MessageSquare,
  Image as ImageIcon,
  FileText,
  ExternalLink,
  Ruler,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "packmate_custom_packaging";
const ITEMS_PER_PAGE = 8;

const initialRequests = [
  {
    id: "CP-1001",
    customer: "Rahul Sharma",
    email: "rahul@gmail.com",
    phone: "9876543210",
    company: "Rahul Enterprises",
    date: "2026-11-22",
    boxType: "Corrugated Box",
    length: "12",
    width: "10",
    height: "8",
    unit: "inches",
    material: "5 Ply",
    quantity: 1000,
    printing: "Full Color",
    color: "CMYK",
    finish: "Matte",
    budget: 25000,
    quotedPrice: 0,
    status: "Pending",
    design: "",
    designName: "",
    designMime: "",
    message: "Need premium packaging for electronic products.",
    adminNote: "",
  },
  {
    id: "CP-1002",
    customer: "Amit Verma",
    email: "amit@gmail.com",
    phone: "9876501234",
    company: "AV Traders",
    date: "2026-11-21",
    boxType: "Mailer Box",
    length: "14",
    width: "12",
    height: "5",
    unit: "inches",
    material: "3 Ply",
    quantity: 500,
    printing: "Single Color",
    color: "Black",
    finish: "Glossy",
    budget: 18000,
    quotedPrice: 16500,
    status: "Quoted",
    design: "",
    designName: "",
    designMime: "",
    message: "Need customized mailer boxes with company logo.",
    adminNote: "Quotation prepared and shared.",
  },
  {
    id: "CP-1003",
    customer: "Priya Singh",
    email: "priya@gmail.com",
    phone: "9876512345",
    company: "PS Retail",
    date: "2026-11-20",
    boxType: "Gift Box",
    length: "10",
    width: "8",
    height: "4",
    unit: "inches",
    material: "Rigid Board",
    quantity: 300,
    printing: "Full Color",
    color: "Custom",
    finish: "Matte",
    budget: 30000,
    quotedPrice: 28000,
    status: "Approved",
    design: "",
    designName: "",
    designMime: "",
    message: "Premium gift boxes for festive packaging.",
    adminNote: "Customer approved quotation.",
  },
  {
    id: "CP-1004",
    customer: "Vikas Gupta",
    email: "vikas@gmail.com",
    phone: "9876523456",
    company: "VG Solutions",
    date: "2026-11-19",
    boxType: "Shipping Box",
    length: "16",
    width: "12",
    height: "10",
    unit: "inches",
    material: "7 Ply",
    quantity: 2000,
    printing: "No Printing",
    color: "Brown",
    finish: "None",
    budget: 40000,
    quotedPrice: 0,
    status: "In Review",
    design: "",
    designName: "",
    designMime: "",
    message: "Strong boxes required for heavy products.",
    adminNote: "Checking material availability.",
  },
  {
    id: "CP-1005",
    customer: "Neha Agarwal",
    email: "neha@gmail.com",
    phone: "9876534567",
    company: "Neha Store",
    date: "2026-11-18",
    boxType: "Kraft Paper Box",
    length: "8",
    width: "6",
    height: "4",
    unit: "inches",
    material: "Kraft Paper",
    quantity: 800,
    printing: "Single Color",
    color: "Green",
    finish: "Matte",
    budget: 15000,
    quotedPrice: 0,
    status: "Pending",
    design: "",
    designName: "",
    designMime: "",
    message: "Eco-friendly packaging for handmade products.",
    adminNote: "",
  },
  {
    id: "CP-1006",
    customer: "Rohit Mehta",
    email: "rohit@gmail.com",
    phone: "9876545678",
    company: "RM Industries",
    date: "2026-11-17",
    boxType: "Mailer Box",
    length: "12",
    width: "10",
    height: "6",
    unit: "inches",
    material: "5 Ply",
    quantity: 1500,
    printing: "Full Color",
    color: "CMYK",
    finish: "Glossy",
    budget: 35000,
    quotedPrice: 32000,
    status: "Rejected",
    design: "",
    designName: "",
    designMime: "",
    message: "Custom branded packaging for online orders.",
    adminNote: "Customer declined the quotation.",
  },
  {
    id: "CP-1007",
    customer: "Karan Malhotra",
    email: "karan@gmail.com",
    phone: "9876546789",
    company: "KM Packaging",
    date: "2026-11-16",
    boxType: "Rigid Box",
    length: "10",
    width: "10",
    height: "5",
    unit: "inches",
    material: "Rigid Board",
    quantity: 250,
    printing: "Full Color",
    color: "Custom",
    finish: "Matte",
    budget: 45000,
    quotedPrice: 42000,
    status: "Quoted",
    design: "",
    designName: "",
    designMime: "",
    message: "Luxury rigid boxes for premium products.",
    adminNote: "Quote shared with customer.",
  },
  {
    id: "CP-1008",
    customer: "Sneha Jain",
    email: "sneha@gmail.com",
    phone: "9876547890",
    company: "SJ Enterprises",
    date: "2026-11-15",
    boxType: "Corrugated Box",
    length: "18",
    width: "14",
    height: "12",
    unit: "inches",
    material: "5 Ply",
    quantity: 600,
    printing: "Single Color",
    color: "Red",
    finish: "Matte",
    budget: 22000,
    quotedPrice: 0,
    status: "Pending",
    design: "",
    designName: "",
    designMime: "",
    message: "Need boxes for shipping clothing products.",
    adminNote: "",
  },
  {
    id: "CP-1009",
    customer: "Ankit Kumar",
    email: "ankit@gmail.com",
    phone: "9876548901",
    company: "AK Distributors",
    date: "2026-11-14",
    boxType: "Shipping Box",
    length: "20",
    width: "16",
    height: "12",
    unit: "inches",
    material: "7 Ply",
    quantity: 1200,
    printing: "No Printing",
    color: "Brown",
    finish: "None",
    budget: 50000,
    quotedPrice: 0,
    status: "In Review",
    design: "",
    designName: "",
    designMime: "",
    message: "Heavy duty packaging required.",
    adminNote: "Reviewing specifications.",
  },
];

const formatPrice = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    "In Review": "bg-purple-50 text-purple-700 border-purple-200",
    Quoted: "bg-blue-50 text-blue-700 border-blue-200",
    Approved: "bg-cyan-50 text-cyan-700 border-cyan-200",
    Rejected: "bg-red-50 text-red-600 border-red-200",
  };

  return styles[status] || styles.Pending;
};

const getDesignType = (request) => {
  const mime = request?.designMime || "";
  const design = request?.design || "";

  if (mime === "application/pdf" || design.startsWith("data:application/pdf")) {
    return "pdf";
  }

  if (mime.startsWith("image/") || design.startsWith("data:image/")) {
    return "image";
  }

  return "unknown";
};

const safeReadRequests = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return initialRequests;

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : initialRequests;
  } catch {
    return initialRequests;
  }
};

export default function AdminCustomPackaging() {
  const [requests, setRequests] = useState(safeReadRequests);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [viewRequest, setViewRequest] = useState(null);
  const [editRequest, setEditRequest] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);

  const [formData, setFormData] = useState({
    quotedPrice: "",
    status: "In Review",
    adminNote: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(requests));
    } catch (error) {
      console.error("Unable to save packaging requests:", error);
      alert(
        "Storage limit reached. Please use smaller uploaded files or connect backend storage.",
      );
    }
  }, [requests]);

  const stats = useMemo(
    () => ({
      total: requests.length,
      pending: requests.filter((r) => r.status === "Pending").length,
      inReview: requests.filter((r) => r.status === "In Review").length,
      quoted: requests.filter((r) => r.status === "Quoted").length,
      approved: requests.filter((r) => r.status === "Approved").length,
    }),
    [requests],
  );

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      const text = search.toLowerCase().trim();

      const matchesSearch =
        r.id?.toLowerCase().includes(text) ||
        r.customer?.toLowerCase().includes(text) ||
        r.email?.toLowerCase().includes(text) ||
        r.company?.toLowerCase().includes(text) ||
        String(r.phone || "").includes(search) ||
        r.boxType?.toLowerCase().includes(text);

      const matchesStatus = statusFilter === "All" || r.status === statusFilter;

      const requestDate = new Date(`${r.date}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const daysAgo = new Date(today);
      daysAgo.setDate(
        today.getDate() - (dateFilter === "Last 7 Days" ? 7 : 30),
      );

      const todayString = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0"),
      ].join("-");

      const matchesDate =
        dateFilter === "All" ||
        (dateFilter === "Today" && r.date === todayString) ||
        (dateFilter === "Last 7 Days" &&
          !Number.isNaN(requestDate.getTime()) &&
          requestDate >= daysAgo) ||
        (dateFilter === "Last 30 Days" &&
          !Number.isNaN(requestDate.getTime()) &&
          requestDate >= daysAgo);

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [requests, search, statusFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / ITEMS_PER_PAGE),
  );

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, dateFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const openEditModal = (request) => {
    setEditRequest(request);

    setFormData({
      quotedPrice: request.quotedPrice || "",
      status: request.status || "In Review",
      adminNote: request.adminNote || "",
    });
  };

  const handleUpdate = (e) => {
    e.preventDefault();

    if (!editRequest) return;

    const price = Number(formData.quotedPrice);

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid quotation price.");
      return;
    }

    if (formData.status === "Quoted" && price <= 0) {
      alert("Please enter a quotation price before marking as Quoted.");
      return;
    }

    const updatedRequest = {
      ...editRequest,
      quotedPrice: price,
      status: formData.status,
      adminNote: formData.adminNote.trim(),
    };

    setRequests((prev) =>
      prev.map((r) => (r.id === editRequest.id ? updatedRequest : r)),
    );

    setEditRequest(null);

    if (viewRequest?.id === editRequest.id) {
      setViewRequest(updatedRequest);
    }
  };

  const handleDelete = () => {
    if (!deleteRequest) return;

    setRequests((prev) => prev.filter((r) => r.id !== deleteRequest.id));

    if (viewRequest?.id === deleteRequest.id) {
      setViewRequest(null);
    }

    setDeleteRequest(null);
  };

  const exportCSV = () => {
    const headers = [
      "Request ID",
      "Customer",
      "Email",
      "Phone",
      "Company",
      "Date",
      "Box Type",
      "Dimensions",
      "Material",
      "Quantity",
      "Printing",
      "Color",
      "Finish",
      "Budget",
      "Quoted Price",
      "Status",
      "Message",
      "Admin Note",
      "Design File",
    ];

    const rows = filteredRequests.map((r) => [
      r.id,
      r.customer,
      r.email,
      r.phone,
      r.company,
      r.date,
      r.boxType,
      `${r.length} x ${r.width} x ${r.height} ${r.unit}`,
      r.material,
      r.quantity,
      r.printing,
      r.color,
      r.finish,
      r.budget,
      r.quotedPrice,
      r.status,
      r.message,
      r.adminNote,
      r.designName,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "packmate-custom-packaging.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const statCards = [
    {
      label: "Total Requests",
      value: stats.total,
      icon: Package,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Pending Requests",
      value: stats.pending,
      icon: Clock,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      label: "In Review",
      value: stats.inReview,
      icon: Eye,
      color: "bg-purple-50 text-purple-600",
    },
    {
      label: "Quoted",
      value: stats.quoted,
      icon: IndianRupee,
      color: "bg-blue-50 text-blue-600",
    },
  ];

  const DetailItem = ({ label, value }) => (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
      <p className="text-[11px] text-gray-500">{label}</p>
      <p className="mt-1 break-words text-[13px] font-semibold text-gray-800">
        {value || "—"}
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-gray-800">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-gray-800">
            Custom Packaging
          </h1>
          <p className="mt-1 text-[13px] text-gray-500">
            Manage custom packaging requests and customer requirements.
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
            placeholder="Search request, customer, company, box type..."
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
              className="h-10 w-full min-w-[150px] appearance-none rounded-lg border border-gray-200 bg-white pl-9 pr-8 text-[13px] outline-none focus:border-orange-400"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Review">In Review</option>
              <option value="Quoted">Quoted</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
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
              className="h-10 w-full min-w-[150px] appearance-none rounded-lg border border-gray-200 bg-white pl-9 pr-8 text-[13px] outline-none focus:border-orange-400"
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
          <table className="w-full min-w-[1150px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3]">
                {[
                  "Request ID",
                  "Customer",
                  "Request Date",
                  "Packaging",
                  "Quantity",
                  "Budget",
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
              {paginatedRequests.length > 0 ? (
                paginatedRequests.map((r) => (
                  <tr key={r.id} className="transition hover:bg-[#f7f9fc]">
                    <td className="border border-[#dce1e8] px-3 py-3">
                      <span className="text-[12px] font-bold text-orange-600">
                        {r.id}
                      </span>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <p className="text-[13px] font-semibold text-gray-800">
                        {r.customer}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {r.company}
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] text-gray-600">
                      {r.date}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <p className="text-[13px] font-semibold text-gray-700">
                        {r.boxType}
                      </p>
                      <p className="mt-0.5 text-[11px] text-gray-500">
                        {r.material}
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-medium text-gray-700">
                      {Number(r.quantity || 0).toLocaleString("en-IN")} pcs
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-medium text-gray-700">
                      {formatPrice(r.budget)}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-bold text-gray-800">
                      {Number(r.quotedPrice) > 0
                        ? formatPrice(r.quotedPrice)
                        : "—"}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                          r.status,
                        )}`}
                      >
                        {r.status}
                      </span>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => setViewRequest(r)}
                          title="View"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          onClick={() => openEditModal(r)}
                          title="Update"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-orange-50 text-orange-600 hover:bg-orange-100"
                        >
                          <Edit size={15} />
                        </button>

                        <button
                          onClick={() => setDeleteRequest(r)}
                          title="Delete"
                          className="flex h-8 w-8 items-center justify-center rounded-md bg-red-50 text-red-500 hover:bg-red-100"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="9"
                    className="border border-[#dce1e8] px-4 py-14 text-center"
                  >
                    <Package size={34} className="mx-auto mb-2 text-gray-300" />
                    <p className="text-[14px] font-semibold text-gray-600">
                      No Packaging Requests Found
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
              {filteredRequests.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" - "}
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredRequests.length)}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-gray-700">
              {filteredRequests.length}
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

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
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
            ))}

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

      {/* View Request Modal */}
      {viewRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-[17px] font-bold text-gray-800">
                  Packaging Request Details
                </h2>
                <p className="mt-0.5 text-[12px] text-gray-500">
                  {viewRequest.id}
                </p>
              </div>

              <button
                onClick={() => setViewRequest(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Customer */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                    <UserRound size={17} className="text-orange-500" />
                    Customer Information
                  </h3>

                  <p className="text-[14px] font-semibold text-gray-800">
                    {viewRequest.customer}
                  </p>

                  <p className="mt-1 text-[12px] text-gray-500">
                    {viewRequest.company || "Individual Customer"}
                  </p>

                  <div className="mt-3 space-y-2 text-[12px] text-gray-600">
                    <p className="flex items-center gap-2 break-all">
                      <Mail size={14} className="shrink-0" />
                      {viewRequest.email}
                    </p>

                    <p className="flex items-center gap-2">
                      <Phone size={14} className="shrink-0" />
                      {viewRequest.phone}
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-4">
                  <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                    <CalendarDays size={17} className="text-orange-500" />
                    Request Information
                  </h3>

                  <div className="space-y-2 text-[12px]">
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Request Date</span>
                      <span className="font-semibold">{viewRequest.date}</span>
                    </p>

                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Request ID</span>
                      <span className="font-semibold">{viewRequest.id}</span>
                    </p>

                    <p className="flex items-center justify-between gap-2">
                      <span className="text-gray-500">Status</span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusStyle(
                          viewRequest.status,
                        )}`}
                      >
                        {viewRequest.status}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-gray-800">
                  <Package size={17} className="text-orange-500" />
                  Packaging Specifications
                </h3>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <DetailItem label="Box Type" value={viewRequest.boxType} />
                  <DetailItem label="Material" value={viewRequest.material} />
                  <DetailItem
                    label="Quantity"
                    value={`${Number(viewRequest.quantity || 0).toLocaleString("en-IN")} Pieces`}
                  />
                  <DetailItem
                    label="Dimensions"
                    value={`${viewRequest.length || "—"} × ${viewRequest.width || "—"} × ${viewRequest.height || "—"} ${viewRequest.unit || ""}`}
                  />
                  <DetailItem label="Printing" value={viewRequest.printing} />
                  <DetailItem label="Print Color" value={viewRequest.color} />
                  <DetailItem label="Finish" value={viewRequest.finish} />
                  <DetailItem
                    label="Customer Budget"
                    value={formatPrice(viewRequest.budget)}
                  />
                </div>
              </div>

              {/* Design Preview */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold text-gray-800">
                  <ImageIcon size={17} className="text-orange-500" />
                  Customer Uploaded Design
                </h3>

                {viewRequest.design ? (
                  <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
                    {getDesignType(viewRequest) === "image" ? (
                      <div className="p-4">
                        <div className="flex min-h-[180px] items-center justify-center rounded-lg bg-white p-3">
                          <img
                            src={viewRequest.design}
                            alt="Customer packaging design"
                            className="max-h-[300px] max-w-full rounded-lg object-contain"
                          />
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <a
                            href={viewRequest.design}
                            download={
                              viewRequest.designName ||
                              `${viewRequest.id}-design.${viewRequest.designMime === "image/png" ? "png" : "jpg"}`
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
                          >
                            <Download size={14} />
                            Download Image
                          </a>

                          <a
                            href={viewRequest.design}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-[12px] font-semibold text-gray-700 hover:bg-gray-50"
                          >
                            <ExternalLink size={14} />
                            Open Image
                          </a>
                        </div>
                      </div>
                    ) : getDesignType(viewRequest) === "pdf" ? (
                      <div className="p-4">
                        <div className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                            <FileText size={26} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-bold text-gray-800">
                              {viewRequest.designName || "Customer Design.pdf"}
                            </p>
                            <p className="mt-1 text-[11px] text-gray-500">
                              PDF Design Document
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <a
                            href={viewRequest.design}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
                          >
                            <ExternalLink size={14} />
                            Open PDF
                          </a>

                          <a
                            href={viewRequest.design}
                            download={
                              viewRequest.designName || "customer-design.pdf"
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-[12px] font-semibold text-gray-700 hover:bg-gray-50"
                          >
                            <Download size={14} />
                            Download PDF
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center">
                        <FileText size={32} className="text-gray-400" />
                        <p className="mt-2 text-[13px] font-semibold text-gray-700">
                          Design file available
                        </p>
                        <p className="mt-1 text-[11px] text-gray-500">
                          File format could not be identified.
                        </p>

                        <a
                          href={viewRequest.design}
                          download={viewRequest.designName || "customer-design"}
                          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
                        >
                          <Download size={14} />
                          Download Design
                        </a>
                      </div>
                    )}

                    {viewRequest.designName && (
                      <div className="border-t border-gray-200 px-4 py-2">
                        <p className="truncate text-[11px] text-gray-500">
                          File: {viewRequest.designName}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 py-8 text-gray-400">
                    <ImageIcon size={30} />
                    <p className="mt-2 text-[12px]">
                      No reference design uploaded
                    </p>
                  </div>
                )}
              </div>

              {/* Customer Message & Admin Note */}
              <div className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-2 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                  <MessageSquare size={16} className="text-orange-500" />
                  Customer Requirements
                </h3>

                <p className="whitespace-pre-wrap text-[12px] leading-5 text-gray-600">
                  {viewRequest.message || "No message provided."}
                </p>

                <h3 className="mb-2 mt-4 text-[13px] font-bold text-gray-800">
                  Admin Note
                </h3>

                <p className="whitespace-pre-wrap text-[12px] leading-5 text-gray-600">
                  {viewRequest.adminNote || "No admin note added."}
                </p>
              </div>

              {/* Price */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-4">
                  <p className="text-[11px] text-gray-500">Customer Budget</p>
                  <p className="mt-1 text-[19px] font-bold text-gray-800">
                    {formatPrice(viewRequest.budget)}
                  </p>
                </div>

                <div className="rounded-lg border border-orange-100 bg-orange-50 p-4">
                  <p className="text-[11px] font-medium text-orange-700">
                    Admin Quoted Price
                  </p>
                  <p className="mt-1 text-[19px] font-bold text-orange-700">
                    {Number(viewRequest.quotedPrice) > 0
                      ? formatPrice(viewRequest.quotedPrice)
                      : "Not quoted"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  onClick={() => setViewRequest(null)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    openEditModal(viewRequest);
                    setViewRequest(null);
                  }}
                  className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e66a2e]"
                >
                  <Edit size={14} />
                  Update Request
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-[17px] font-bold text-gray-800">
                  Update Packaging Request
                </h2>
                <p className="mt-0.5 text-[12px] text-gray-500">
                  {editRequest.id} · {editRequest.customer}
                </p>
              </div>

              <button
                onClick={() => setEditRequest(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-4 p-5">
              <div className="rounded-lg bg-orange-50 p-3">
                <p className="text-[11px] font-medium text-orange-700">
                  Customer Budget
                </p>
                <p className="mt-1 text-[20px] font-bold text-orange-700">
                  {formatPrice(editRequest.budget)}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Admin Quoted Price (₹)
                </label>

                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={formData.quotedPrice}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      quotedPrice: e.target.value,
                    })
                  }
                  placeholder="Enter quotation price"
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-[13px] outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Request Status *
                </label>

                <select
                  required
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value,
                    })
                  }
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-[13px] outline-none focus:border-orange-400"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Review">In Review</option>
                  <option value="Quoted">Quoted</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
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
                  placeholder="Add internal note or customer response..."
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-[13px] outline-none focus:border-orange-400"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditRequest(null)}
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
      {deleteRequest && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={24} />
            </div>

            <h3 className="text-center text-[16px] font-bold text-gray-800">
              Delete Request?
            </h3>

            <p className="mt-2 text-center text-[12px] leading-5 text-gray-500">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-700">
                {deleteRequest.id}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-5 flex justify-center gap-2">
              <button
                onClick={() => setDeleteRequest(null)}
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
