
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  IndianRupee,
  CalendarDays,
  Eye,
  X,
  Mail,
  Phone,
  Ruler,
  FileText,
  Download,
  ExternalLink,
  MessageSquare,
  Image as ImageIcon,
  ChevronRight,
  ClipboardList,
  Building2,
  Box,
} from "lucide-react";

const STORAGE_KEY = "packmate_custom_packaging";

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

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

  if (
    mime === "application/pdf" ||
    design.startsWith("data:application/pdf")
  ) return "pdf";

  if (
    mime.startsWith("image/") ||
    design.startsWith("data:image/")
  ) return "image";

  return "unknown";
};

const getTimeline = (status) => {
  const steps = [
    {
      label: "Request Submitted",
      description: "Your request has been received.",
    },
    {
      label: "Under Review",
      description: "Admin is checking your requirements.",
    },
    {
      label: "Quotation",
      description: "Your quotation has been prepared.",
    },
    {
      label: "Final Decision",
      description: "Your request has been reviewed.",
    },
  ];

  const statusIndex = {
    Pending: 0,
    "In Review": 1,
    Quoted: 2,
    Approved: 3,
    Rejected: 3,
  };

  return {
    steps,
    current: statusIndex[status] ?? 0,
    rejected: status === "Rejected",
  };
};

export default function CustomPackagingTracking() {
  const [requests, setRequests] = useState([]);
  const [email, setEmail] = useState("");
  const [searchedEmail, setSearchedEmail] = useState("");
  const [searched, setSearched] = useState(false);
  const [viewRequest, setViewRequest] = useState(null);

  useEffect(() => {
    const loadRequests = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : [];
        setRequests(Array.isArray(parsed) ? parsed : []);
      } catch (error) {
        console.error("Unable to load packaging requests:", error);
        setRequests([]);
      }
    };

    loadRequests();

    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) loadRequests();
    };

    window.addEventListener("storage", handleStorage);

    // Same-tab updates from Admin and other customer pages.
    const handleCustomUpdate = () => loadRequests();
    window.addEventListener("packmate-packaging-updated", handleCustomUpdate);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener(
        "packmate-packaging-updated",
        handleCustomUpdate
      );
    };
  }, []);

  const customerRequests = useMemo(() => {
    if (!searchedEmail) return [];

    return requests
      .filter(
        (request) =>
          request.email?.trim().toLowerCase() ===
          searchedEmail.trim().toLowerCase()
      )
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [requests, searchedEmail]);

  const handleSearch = (e) => {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      alert("Please enter a valid email address.");
      return;
    }

    setSearchedEmail(cleanEmail);
    setSearched(true);
    setViewRequest(null);
  };

  const stats = useMemo(() => ({
    total: customerRequests.length,
    pending: customerRequests.filter((r) => r.status === "Pending").length,
    inReview: customerRequests.filter((r) => r.status === "In Review").length,
    quoted: customerRequests.filter((r) => r.status === "Quoted").length,
    approved: customerRequests.filter((r) => r.status === "Approved").length,
  }), [customerRequests]);

  const DetailItem = ({ label, value }) => (
    <div className="rounded border border-gray-200 bg-[#f8f9fb] p-3">
      <p className="text-[10px] text-gray-500">{label}</p>
      <p className="mt-1 break-words text-[12px] font-semibold text-gray-800">
        {value || "—"}
      </p>
    </div>
  );

  const Timeline = ({ status }) => {
    const timeline = getTimeline(status);

    return (
      <div>
        {timeline.steps.map((step, index) => {
          const completed = index <= timeline.current;
          const rejectedStep =
            timeline.rejected && index === timeline.steps.length - 1;

          return (
            <div
              key={step.label}
              className="relative flex gap-3 pb-5 last:pb-0"
            >
              {index !== timeline.steps.length - 1 && (
                <div
                  className={`absolute left-[11px] top-6 h-full w-[2px] ${
                    index < timeline.current
                      ? "bg-green-400"
                      : "bg-gray-200"
                  }`}
                />
              )}

              <div
                className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  rejectedStep
                    ? "bg-red-100 text-red-600"
                    : completed
                    ? "bg-green-100 text-green-600"
                    : "bg-gray-100 text-gray-400"
                }`}
              >
                {rejectedStep ? (
                  <XCircle size={14} />
                ) : completed ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <span className="text-[10px] font-bold">{index + 1}</span>
                )}
              </div>

              <div>
                <p
                  className={`text-[12px] font-semibold ${
                    completed ? "text-gray-800" : "text-gray-400"
                  }`}
                >
                  {step.label}
                  {rejectedStep && " — Rejected"}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const statCards = [
    {
      label: "Total Requests",
      value: stats.total,
      icon: Package,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Pending",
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

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-4 text-gray-800 sm:px-5 lg:px-7">
      <div className="mx-auto max-w-7xl">

        {/* Page Heading */}
        <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-[20px] font-bold text-gray-800">
              My Custom Packaging
            </h1>
            <p className="mt-1 text-[11px] text-gray-500">
              Track your custom packaging requests and quotations.
            </p>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-gray-500">
            <span>My Account</span>
            <ChevronRight size={13} />
            <span className="font-semibold text-orange-600">
              Custom Packaging
            </span>
          </div>
        </div>

        {/* Search Section */}
        <div className="mb-4 border border-gray-200 bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center bg-orange-50 text-orange-600">
              <Package size={21} />
            </div>

            <div>
              <h2 className="text-[14px] font-bold text-gray-800">
                Track Your Packaging Requests
              </h2>
              <p className="mt-0.5 text-[11px] text-gray-500">
                Enter the email used when submitting your request.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative flex-1">
              <Mail
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email address"
                className="h-10 w-full border border-gray-300 bg-white pl-9 pr-3 text-[12px] outline-none focus:border-orange-400"
                required
              />
            </div>

            <button
              type="submit"
              className="flex h-10 items-center justify-center gap-2 bg-[#F0783C] px-6 text-[12px] font-semibold text-white transition hover:bg-[#e66a2e]"
            >
              <Search size={15} />
              Track Requests
            </button>
          </form>
        </div>

        {searched && (
          <>
            {/* Statistics */}
            <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {statCards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.label}
                    className="border border-gray-200 bg-white p-3 sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] text-gray-500">
                          {card.label}
                        </p>
                        <h3 className="mt-1 text-[22px] font-bold text-gray-800">
                          {card.value}
                        </h3>
                      </div>

                      <div className={`flex h-9 w-9 items-center justify-center ${card.color}`}>
                        <Icon size={19} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Request List Heading */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-bold text-gray-800">
                  Your Requests
                </h2>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  Showing requests for {searchedEmail}
                </p>
              </div>

              <span className="border border-orange-100 bg-orange-50 px-3 py-1 text-[11px] font-semibold text-orange-600">
                {customerRequests.length} Requests
              </span>
            </div>

            {/* Requests */}
            {customerRequests.length > 0 ? (
              <div className="space-y-3">
                {customerRequests.map((request) => (
                  <div
                    key={request.id}
                    className="border border-gray-200 bg-white p-4 transition hover:border-orange-200 sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-orange-50 text-orange-600">
                          <Package size={22} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-[13px] font-bold text-gray-800">
                            {request.boxType || "Custom Packaging"}
                          </h3>

                          <p className="mt-1 text-[11px] font-semibold text-orange-600">
                            {request.id}
                          </p>

                          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-gray-500">
                            <span className="flex items-center gap-1">
                              <CalendarDays size={12} />
                              {request.date || "—"}
                            </span>

                            <span className="flex items-center gap-1">
                              <Package size={12} />
                              {Number(request.quantity || 0).toLocaleString("en-IN")} Pieces
                            </span>

                            <span className="flex items-center gap-1">
                              <Ruler size={12} />
                              {request.length || "—"} × {request.width || "—"} × {request.height || "—"} {request.unit || ""}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 border-t border-gray-100 pt-3 lg:border-0 lg:pt-0">
                        <div className="min-w-[95px]">
                          <p className="text-[10px] text-gray-500">
                            Quoted Price
                          </p>
                          <p className="mt-1 text-[15px] font-bold text-gray-800">
                            {Number(request.quotedPrice) > 0
                              ? formatPrice(request.quotedPrice)
                              : "Not quoted"}
                          </p>
                        </div>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold ${getStatusStyle(request.status)}`}
                        >
                          {request.status || "Pending"}
                        </span>

                        <button
                          onClick={() => setViewRequest(request)}
                          className="flex h-9 items-center gap-2 bg-[#F0783C] px-4 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
                        >
                          <Eye size={14} />
                          View Details
                        </button>
                      </div>
                    </div>

                    {request.adminNote && (
                      <div className="mt-4 flex gap-2 border border-blue-100 bg-blue-50 p-3 text-[11px] text-blue-800">
                        <MessageSquare size={15} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="font-semibold">Admin Response</p>
                          <p className="mt-1">{request.adminNote}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="border border-gray-200 bg-white px-4 py-14 text-center">
                <Package size={38} className="mx-auto mb-3 text-gray-300" />
                <h3 className="text-[14px] font-bold text-gray-700">
                  No Requests Found
                </h3>
                <p className="mt-1 text-[11px] text-gray-500">
                  We couldn't find packaging requests for {searchedEmail}.
                </p>
              </div>
            )}
          </>
        )}

        {!searched && (
          <div className="border border-dashed border-gray-300 bg-white px-4 py-12 text-center">
            <ClipboardList size={35} className="mx-auto mb-3 text-gray-300" />
            <h3 className="text-[14px] font-bold text-gray-700">
              Track Your Packaging Request
            </h3>
            <p className="mt-1 text-[11px] text-gray-500">
              Enter your email above to see your request status and quotation.
            </p>
          </div>
        )}
      </div>

      {/* Request Details Modal */}
      {viewRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5"
          onClick={() => setViewRequest(null)}
        >
          <div
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 sm:px-5">
              <div>
                <h2 className="text-[15px] font-bold text-gray-800">
                  Request Details
                </h2>
                <p className="mt-0.5 text-[11px] text-orange-600">
                  {viewRequest.id}
                </p>
              </div>

              <button
                onClick={() => setViewRequest(null)}
                className="p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 p-4 sm:p-5">

              {/* Status and Quotation */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="border border-gray-200 p-4">
                  <p className="text-[10px] text-gray-500">
                    Current Status
                  </p>

                  <span className={`mt-2 inline-flex rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(viewRequest.status)}`}>
                    {viewRequest.status || "Pending"}
                  </span>

                  <p className="mt-3 text-[10px] text-gray-500">
                    Submitted on {viewRequest.date || "—"}
                  </p>
                </div>

                <div className="border border-orange-100 bg-orange-50 p-4">
                  <p className="text-[10px] font-medium text-orange-700">
                    Admin Quotation
                  </p>

                  <p className="mt-2 text-[22px] font-bold text-orange-700">
                    {Number(viewRequest.quotedPrice) > 0
                      ? formatPrice(viewRequest.quotedPrice)
                      : "Not quoted yet"}
                  </p>

                  <p className="mt-1 text-[10px] text-orange-600">
                    Your Budget: {formatPrice(viewRequest.budget)}
                  </p>
                </div>
              </div>

              {/* Timeline */}
              <div className="border border-gray-200 p-4">
                <h3 className="mb-4 text-[13px] font-bold text-gray-800">
                  Request Progress
                </h3>
                <Timeline status={viewRequest.status} />
              </div>

              {/* Customer Information */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                  <Mail size={15} className="text-orange-500" />
                  Customer Information
                </h3>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <DetailItem label="Name" value={viewRequest.customer} />
                  <DetailItem label="Company" value={viewRequest.company} />
                  <DetailItem label="Email" value={viewRequest.email} />
                  <DetailItem label="Phone" value={viewRequest.phone} />
                </div>
              </div>

              {/* Packaging Specifications */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                  <Box size={15} className="text-orange-500" />
                  Packaging Specifications
                </h3>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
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
                  <DetailItem label="Color" value={viewRequest.color} />
                  <DetailItem label="Finish" value={viewRequest.finish} />
                </div>
              </div>

              {/* Uploaded Design */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-[13px] font-bold text-gray-800">
                  <ImageIcon size={15} className="text-orange-500" />
                  Uploaded Design
                </h3>

                {viewRequest.design ? (
                  <div className="border border-gray-200 bg-[#f8f9fb] p-4">
                    {getDesignType(viewRequest) === "image" ? (
                      <img
                        src={viewRequest.design}
                        alt="Uploaded packaging design"
                        className="mx-auto max-h-[280px] max-w-full object-contain"
                      />
                    ) : (
                      <div className="flex items-center gap-3">
                        <FileText size={30} className="text-red-500" />
                        <div className="min-w-0">
                          <p className="truncate text-[12px] font-semibold text-gray-800">
                            {viewRequest.designName || "Uploaded Design"}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {getDesignType(viewRequest) === "pdf"
                              ? "PDF Document"
                              : "Design File"}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      <a
                        href={viewRequest.design}
                        download={viewRequest.designName || `${viewRequest.id}-design`}
                        className="inline-flex items-center gap-2 bg-[#F0783C] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
                      >
                        <Download size={14} />
                        Download Design
                      </a>

                      <a
                        href={viewRequest.design}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 border border-gray-200 bg-white px-4 py-2 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
                      >
                        <ExternalLink size={14} />
                        Open File
                      </a>
                    </div>
                  </div>
                ) : (
                  <p className="border border-dashed border-gray-300 p-5 text-center text-[11px] text-gray-400">
                    No design uploaded.
                  </p>
                )}
              </div>

              {/* Customer Message */}
              <div className="border border-gray-200 p-4">
                <h3 className="mb-2 flex items-center gap-2 text-[12px] font-bold text-gray-800">
                  <MessageSquare size={15} className="text-orange-500" />
                  Your Requirements
                </h3>

                <p className="whitespace-pre-wrap text-[11px] leading-5 text-gray-600">
                  {viewRequest.message || "No additional message."}
                </p>
              </div>

              {/* Admin Response */}
              <div className="border border-blue-100 bg-blue-50 p-4">
                <h3 className="mb-2 flex items-center gap-2 text-[12px] font-bold text-blue-800">
                  <MessageSquare size={15} />
                  Admin Response
                </h3>

                <p className="whitespace-pre-wrap text-[11px] leading-5 text-blue-700">
                  {viewRequest.adminNote ||
                    "No response from Admin yet. Please check again later."}
                </p>
              </div>

              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button
                  onClick={() => setViewRequest(null)}
                  className="border border-gray-200 px-5 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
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
