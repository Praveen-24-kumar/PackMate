
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  Eye,
  X,
  CalendarDays,
  IndianRupee,
  Ruler,
  FileImage,
  FileText,
  Download,
  ExternalLink,
  MessageSquare,
  Layers,
  Palette,
  Printer,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "packmate_custom_packaging";
const PAGE_SIZE = 8;

const readCustomer = () => {
  try {
    const user =
      localStorage.getItem("packmate_user") ||
      localStorage.getItem("user");

    return user ? JSON.parse(user) : null;
  } catch {
    return null;
  }
};

const readRequests = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const getCustomerName = (customer) =>
  customer?.name ||
  customer?.fullName ||
  customer?.firstName ||
  customer?.username ||
  customer?.customerName ||
  "";

const getRequestId = (request) =>
  request?.id || request?.requestId || request?.RequestId || "N/A";

const getRequestDate = (request) => {
  const date = request?.date || request?.createdAt;
  if (!date) return "—";

  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;

const getStatusStyle = (status) => {
  const value = String(status || "Pending").toLowerCase();

  if (value === "approved") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (value === "quoted") {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  if (value === "in review" || value === "in-review") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (value === "rejected") {
    return "bg-red-50 text-red-700 border-red-200";
  }

  return "bg-gray-100 text-gray-600 border-gray-200";
};

const getStatusIcon = (status) => {
  const value = String(status || "Pending").toLowerCase();

  if (value === "approved") return CheckCircle2;
  if (value === "quoted") return IndianRupee;
  if (value === "rejected") return XCircle;
  if (value === "in review" || value === "in-review") return Clock;

  return AlertCircle;
};

const getDesignType = (request) => {
  const mime = request?.designMime || "";
  const design = request?.design || "";

  if (
    mime === "application/pdf" ||
    design.startsWith("data:application/pdf")
  ) {
    return "pdf";
  }

  if (
    mime.startsWith("image/") ||
    design.startsWith("data:image/")
  ) {
    return "image";
  }

  return "unknown";
};

const getDimensions = (request) => {
  const { length, width, height, unit } = request || {};

  if (!length && !width && !height) return "—";

  return `${length || 0} × ${width || 0} × ${height || 0} ${
    unit || "cm"
  }`;
};

const isMyRequest = (request, customer) => {
  if (!customer) return false;

  const email = String(
    customer.email || customer.Email || ""
  ).toLowerCase();

  const customerId = String(
    customer.customerId || customer.id || customer.CustomerId || ""
  );

  const name = getCustomerName(customer).toLowerCase();

  const requestEmail = String(
    request.customerEmail || request.email || ""
  ).toLowerCase();

  const requestCustomerId = String(
    request.customerId || request.CustomerId || ""
  );

  const requestName = String(
    request.customer || request.customerName || ""
  ).toLowerCase();

  if (email && requestEmail) return email === requestEmail;

  if (customerId && requestCustomerId) {
    return customerId === requestCustomerId;
  }

  return Boolean(name && requestName && name === requestName);
};

function StatusBadge({ status }) {
  const Icon = getStatusIcon(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${getStatusStyle(
        status
      )}`}
    >
      <Icon size={12} />
      {status || "Pending"}
    </span>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-2.5 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-xs text-gray-500">{label}</span>
      <span className="text-xs font-semibold text-gray-800 sm:text-right">
        {value || "—"}
      </span>
    </div>
  );
}

export default function MyCustomPackaging() {
  const [customer] = useState(() => readCustomer());
  const [requests, setRequests] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRequest, setSelectedRequest] = useState(null);

  const loadRequests = () => {
    setRequests(readRequests());
  };

  useEffect(() => {
    loadRequests();

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        loadRequests();
      }
    };

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", loadRequests);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", loadRequests);
    };
  }, []);

  const myRequests = useMemo(
    () => requests.filter((request) => isMyRequest(request, customer)),
    [requests, customer]
  );

  const stats = useMemo(
    () => ({
      total: myRequests.length,
      pending: myRequests.filter(
        (item) => String(item.status).toLowerCase() === "pending"
      ).length,
      inReview: myRequests.filter(
        (item) => String(item.status).toLowerCase() === "in review"
      ).length,
      quoted: myRequests.filter(
        (item) => ["quoted", "approved"].includes(
          String(item.status).toLowerCase()
        )
      ).length,
    }),
    [myRequests]
  );

  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase();

    return myRequests.filter((request) => {
      const matchesSearch =
        !term ||
        [
          getRequestId(request),
          request.boxType,
          request.material,
          request.status,
          request.company,
        ].some((value) =>
          String(value || "").toLowerCase().includes(term)
        );

      const matchesStatus =
        statusFilter === "All" ||
        String(request.status || "Pending").toLowerCase() ===
          statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [myRequests, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRequests.length / PAGE_SIZE)
  );

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const openDesign = (request) => {
    if (!request.design) return;
    window.open(request.design, "_blank", "noopener,noreferrer");
  };

  const downloadDesign = (request) => {
    if (!request.design) return;

    const link = document.createElement("a");
    link.href = request.design;
    link.download =
      request.designName ||
      `${getRequestId(request)}-design`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const renderDesign = (request) => {
    const type = getDesignType(request);

    if (!request.design || type === "unknown") {
      return (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-5 text-center">
          <FileImage className="mx-auto mb-2 text-gray-400" size={25} />
          <p className="text-xs font-semibold text-gray-600">
            No design uploaded
          </p>
        </div>
      );
    }

    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3">
        {type === "image" ? (
          <img
            src={request.design}
            alt={request.designName || "Packaging design"}
            className="max-h-64 w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex items-center gap-3 rounded-lg bg-white p-4">
            <FileText className="text-red-500" size={30} />
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-gray-800">
                {request.designName || "Packaging design.pdf"}
              </p>
              <p className="text-[11px] text-gray-500">PDF document</p>
            </div>
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openDesign(request)}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 text-[11px] font-semibold text-gray-700 hover:bg-gray-100"
          >
            <ExternalLink size={13} />
            Open File
          </button>

          <button
            type="button"
            onClick={() => downloadDesign(request)}
            className="flex h-8 items-center gap-1.5 rounded-lg bg-[#F0783C] px-3 text-[11px] font-semibold text-white hover:bg-[#e5682d]"
          >
            <Download size={13} />
            Download
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-w-0">
      {/* PAGE HEADER */}
      {/* <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-bold text-gray-800">
            My Custom Packaging
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Track your custom packaging requests and quotations.
          </p>
        </div>

        <button
          type="button"
          onClick={loadRequests}
          className="flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div> */}

      {/* SUMMARY */}
      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          {
            label: "Total Requests",
            value: stats.total,
            icon: Package,
            color: "text-orange-600",
            bg: "bg-orange-50",
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: Clock,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "In Review",
            value: stats.inReview,
            icon: AlertCircle,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Quoted / Approved",
            value: stats.quoted,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-gray-200 bg-white p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-medium text-gray-500">
                    {item.label}
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-800">
                    {item.value}
                  </p>
                </div>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.bg} ${item.color}`}
                >
                  <Icon size={18} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* REQUEST LIST */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-4 py-3 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-sm font-bold text-gray-800">
              Packaging Requests
            </h2>
            <p className="mt-0.5 text-[11px] text-gray-500">
              {filteredRequests.length} request(s) found
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search request..."
                className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-xs outline-none focus:border-orange-400 sm:w-52"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs outline-none focus:border-orange-400"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Review">In Review</option>
              <option value="Quoted">Quoted</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
        </div>

        {paginatedRequests.length === 0 ? (
          <div className="px-4 py-14 text-center">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
              <Package size={25} />
            </div>
            <h3 className="text-sm font-bold text-gray-800">
              No Packaging Requests Found
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Your custom packaging requests will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse text-left">
                <thead className="bg-[#edf0f3]">
                  <tr className="text-[11px] font-bold text-gray-600">
                    {[
                      "REQUEST ID",
                      "PACKAGING",
                      "DIMENSIONS",
                      "QUANTITY",
                      "REQUEST DATE",
                      "QUOTED PRICE",
                      "STATUS",
                      "ACTION",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="border border-gray-200 px-3 py-3"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {paginatedRequests.map((request) => (
                    <tr
                      key={getRequestId(request)}
                      className="text-xs text-gray-700 hover:bg-gray-50"
                    >
                      <td className="border border-gray-100 px-3 py-3 font-bold text-[#E96D32]">
                        {getRequestId(request)}
                      </td>

                      <td className="border border-gray-100 px-3 py-3">
                        <p className="font-semibold text-gray-800">
                          {request.boxType || "Custom Box"}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-500">
                          {request.material || "Material not specified"}
                        </p>
                      </td>

                      <td className="border border-gray-100 px-3 py-3">
                        {getDimensions(request)}
                      </td>

                      <td className="border border-gray-100 px-3 py-3 font-semibold">
                        {Number(request.quantity || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="border border-gray-100 px-3 py-3">
                        {getRequestDate(request)}
                      </td>

                      <td className="border border-gray-100 px-3 py-3 font-bold text-gray-800">
                        {Number(request.quotedPrice || 0) > 0
                          ? formatCurrency(request.quotedPrice)
                          : "Not quoted"}
                      </td>

                      <td className="border border-gray-100 px-3 py-3">
                        <StatusBadge status={request.status} />
                      </td>

                      <td className="border border-gray-100 px-3 py-3">
                        <button
                          type="button"
                          onClick={() => setSelectedRequest(request)}
                          title="View Details"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-100 bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
              <p className="text-[11px] text-gray-500">
                Showing{" "}
                {filteredRequests.length === 0
                  ? 0
                  : (currentPage - 1) * PAGE_SIZE + 1}
                {" - "}
                {Math.min(currentPage * PAGE_SIZE, filteredRequests.length)}
                {" of "}
                {filteredRequests.length} entries
              </p>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((page) => page - 1)}
                  className="h-8 rounded-lg border border-gray-200 px-3 text-xs disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-xs font-semibold text-gray-600">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((page) => page + 1)}
                  className="h-8 rounded-lg border border-gray-200 px-3 text-xs disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* REQUEST DETAILS MODAL */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRequest(null);
            }
          }}
        >
          <div className="max-h-[92vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3 sm:px-5">
              <div>
                <h2 className="text-sm font-bold text-gray-800">
                  Packaging Request Details
                </h2>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  {getRequestId(selectedRequest)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[calc(92vh-65px)] overflow-y-auto p-4 sm:p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-orange-50 p-3">
                <div>
                  <p className="text-[11px] text-gray-500">Request Status</p>
                  <div className="mt-1">
                    <StatusBadge status={selectedRequest.status} />
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-[11px] text-gray-500">Quoted Price</p>
                  <p className="mt-1 text-lg font-bold text-[#E96D32]">
                    {Number(selectedRequest.quotedPrice || 0) > 0
                      ? formatCurrency(selectedRequest.quotedPrice)
                      : "Awaiting Quote"}
                  </p>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* PACKAGING DETAILS */}
                <section className="rounded-xl border border-gray-200 p-3">
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
                    <Package size={15} className="text-[#F0783C]" />
                    Packaging Details
                  </h3>

                  <DetailRow
                    label="Box Type"
                    value={selectedRequest.boxType}
                  />
                  <DetailRow
                    label="Material"
                    value={selectedRequest.material}
                  />
                  <DetailRow
                    label="Dimensions"
                    value={getDimensions(selectedRequest)}
                  />
                  <DetailRow
                    label="Quantity"
                    value={Number(
                      selectedRequest.quantity || 0
                    ).toLocaleString("en-IN")}
                  />
                  <DetailRow
                    label="Budget"
                    value={
                      selectedRequest.budget
                        ? formatCurrency(selectedRequest.budget)
                        : "Not specified"
                    }
                  />
                  <DetailRow
                    label="Request Date"
                    value={getRequestDate(selectedRequest)}
                  />
                </section>

                {/* PRINTING DETAILS */}
                <section className="rounded-xl border border-gray-200 p-3">
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
                    <Palette size={15} className="text-[#F0783C]" />
                    Printing & Finishing
                  </h3>

                  <DetailRow
                    label="Printing"
                    value={selectedRequest.printing}
                  />
                  <DetailRow
                    label="Color Preference"
                    value={selectedRequest.color}
                  />
                  <DetailRow
                    label="Finishing"
                    value={selectedRequest.finish}
                  />
                  <DetailRow
                    label="Company"
                    value={selectedRequest.company}
                  />
                  <DetailRow
                    label="Customer"
                    value={
                      selectedRequest.customer ||
                      selectedRequest.customerName
                    }
                  />
                  <DetailRow
                    label="Contact"
                    value={
                      selectedRequest.email ||
                      selectedRequest.customerEmail
                    }
                  />
                </section>
              </div>

              {/* CUSTOMER MESSAGE */}
              <section className="mt-4 rounded-xl border border-gray-200 p-3">
                <h3 className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
                  <MessageSquare size={15} className="text-[#F0783C]" />
                  Your Requirements
                </h3>
                <p className="whitespace-pre-wrap text-xs leading-6 text-gray-600">
                  {selectedRequest.message || "No additional message provided."}
                </p>
              </section>

              {/* ADMIN NOTE */}
              {selectedRequest.adminNote && (
                <section className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                  <h3 className="mb-2 flex items-center gap-2 text-xs font-bold text-blue-800">
                    <MessageSquare size={15} />
                    Admin Note
                  </h3>
                  <p className="whitespace-pre-wrap text-xs leading-6 text-blue-700">
                    {selectedRequest.adminNote}
                  </p>
                </section>
              )}

              {/* DESIGN FILE */}
              <section className="mt-4">
                <h3 className="mb-2 flex items-center gap-2 text-xs font-bold text-gray-800">
                  <FileImage size={15} className="text-[#F0783C]" />
                  Uploaded Design
                </h3>
                {renderDesign(selectedRequest)}
              </section>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="h-9 rounded-lg bg-gray-100 px-5 text-xs font-bold text-gray-700 hover:bg-gray-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
