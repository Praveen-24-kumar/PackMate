
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Download,
  Eye,
  MessageSquare,
  X,
  Send,
  Headphones,
  Clock,
  CheckCircle2,
  AlertCircle,
  UserRound,
  Package,
  Filter,
  ChevronLeft,
  ChevronRight,
  Ticket,
} from "lucide-react";

const STORAGE_KEY = "packmate_support_tickets";
const ITEMS_PER_PAGE = 8;

const STATUS_OPTIONS = [
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Urgent"];

const getTicketId = (ticket) =>
  ticket?.ticketId || ticket?.id || "N/A";

const getCustomerName = (ticket) =>
  ticket?.customerName ||
  ticket?.customer ||
  "Customer";

const getCustomerEmail = (ticket) =>
  ticket?.customerEmail ||
  ticket?.email ||
  "";

const getDate = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getDateTime = (value) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyle = (status) => {
  switch (status) {
    case "Open":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "In Progress":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Resolved":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Closed":
      return "bg-gray-100 text-gray-600 border-gray-200";
    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
};

const getPriorityStyle = (priority) => {
  switch (priority) {
    case "Urgent":
      return "bg-red-50 text-red-600";
    case "High":
      return "bg-orange-50 text-orange-600";
    case "Medium":
      return "bg-yellow-50 text-yellow-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

const readTickets = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

export default function AdminSupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");

  const loadTickets = () => {
    setTickets(readTickets());
  };

  useEffect(() => {
    loadTickets();

    const handleStorage = (event) => {
      if (!event.key || event.key === STORAGE_KEY) {
        loadTickets();
      }
    };

    const handleFocus = () => loadTickets();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  const persistTickets = (updatedTickets) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTickets));
    setTickets(updatedTickets);

    window.dispatchEvent(
      new Event("packmate-support-tickets-updated")
    );

    return updatedTickets;
  };

  const stats = useMemo(() => {
    return {
      total: tickets.length,
      open: tickets.filter((t) => t.status === "Open").length,
      progress: tickets.filter((t) => t.status === "In Progress").length,
      resolved: tickets.filter((t) => t.status === "Resolved").length,
      closed: tickets.filter((t) => t.status === "Closed").length,
    };
  }, [tickets]);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        tickets
          .map((ticket) => ticket.category)
          .filter(Boolean)
      ),
    ];
  }, [tickets]);

  const filteredTickets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return tickets
      .filter((ticket) => {
        const matchesSearch =
          !term ||
          [
            getTicketId(ticket),
            getCustomerName(ticket),
            getCustomerEmail(ticket),
            ticket.subject,
            ticket.orderId,
            ticket.category,
            ticket.description,
          ].some((value) =>
            String(value || "").toLowerCase().includes(term)
          );

        const matchesStatus =
          statusFilter === "All" ||
          ticket.status === statusFilter;

        const matchesPriority =
          priorityFilter === "All" ||
          ticket.priority === priorityFilter;

        const matchesCategory =
          categoryFilter === "All" ||
          ticket.category === categoryFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPriority &&
          matchesCategory
        );
      })
      .sort(
        (a, b) =>
          new Date(b.updatedAt || b.createdAt || 0) -
          new Date(a.updatedAt || a.createdAt || 0)
      );
  }, [
    tickets,
    search,
    statusFilter,
    priorityFilter,
    categoryFilter,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTickets.length / ITEMS_PER_PAGE)
  );

  const paginatedTickets = filteredTickets.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, priorityFilter, categoryFilter]);

  const updateTicket = (ticketId, changes) => {
    const updated = tickets.map((ticket) =>
      String(getTicketId(ticket)) === String(ticketId)
        ? {
            ...ticket,
            ...changes,
            updatedAt: new Date().toISOString(),
          }
        : ticket
    );

    persistTickets(updated);

    const latest = updated.find(
      (ticket) =>
        String(getTicketId(ticket)) === String(ticketId)
    );

    if (latest) setSelectedTicket(latest);

    return latest;
  };

  const handleStatusChange = (ticket, newStatus) => {
    const updated = updateTicket(getTicketId(ticket), {
      status: newStatus,
    });

    if (updated) {
      setMessage("Ticket status updated successfully.");
      setTimeout(() => setMessage(""), 2500);
    }
  };

  const handleSendReply = () => {
    if (!selectedTicket || !reply.trim()) return;

    setUpdating(true);

    const newMessage = {
      id: `MSG-${Date.now()}`,
      sender: "admin",
      senderName: "Support Team",
      message: reply.trim(),
      createdAt: new Date().toISOString(),
    };

    const previousMessages = Array.isArray(selectedTicket.messages)
      ? selectedTicket.messages
      : [];

    const updated = updateTicket(getTicketId(selectedTicket), {
      messages: [...previousMessages, newMessage],
      status:
        selectedTicket.status === "Open"
          ? "In Progress"
          : selectedTicket.status,
    });

    if (updated) {
      setReply("");
      setMessage("Reply sent successfully.");
      setTimeout(() => setMessage(""), 2500);
    }

    setUpdating(false);
  };

  const exportCSV = () => {
    if (!filteredTickets.length) return;

    const headers = [
      "Ticket ID",
      "Customer",
      "Email",
      "Order ID",
      "Category",
      "Subject",
      "Priority",
      "Status",
      "Created Date",
      "Updated Date",
    ];

    const rows = filteredTickets.map((ticket) => [
      getTicketId(ticket),
      getCustomerName(ticket),
      getCustomerEmail(ticket),
      ticket.orderId || "",
      ticket.category || "",
      ticket.subject || "",
      ticket.priority || "",
      ticket.status || "",
      getDate(ticket.createdAt),
      getDate(ticket.updatedAt),
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "packmate-support-tickets.csv";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const openDetails = (ticket) => {
    setSelectedTicket(ticket);
    setReply("");
  };

  const closeDetails = () => {
    setSelectedTicket(null);
    setReply("");
  };

  const getConversationMessages = (ticket) => {
    return Array.isArray(ticket?.messages)
      ? ticket.messages
      : [];
  };

  return (
    <div className="min-w-0 space-y-4">
      {/* PAGE HEADER */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-bold text-gray-800">
              Support Tickets
            </h1>
            <span className="rounded-full bg-orange-100 px-2.5 py-1 text-[10px] font-bold text-[#E96D32]">
              {tickets.length} Tickets
            </span>
          </div>
          <p className="mt-1 text-[12px] text-gray-500">
            Manage customer queries, complaints and support conversations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadTickets}
            className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportCSV}
            disabled={!filteredTickets.length}
            className="flex h-9 items-center gap-2 rounded-lg bg-[#F0783C] px-3 text-[12px] font-semibold text-white hover:bg-[#e5682d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      {/* MESSAGE */}
      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[12px] font-medium text-emerald-700">
          <CheckCircle2 size={16} />
          {message}
        </div>
      )}

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
        {[
          {
            label: "Total Tickets",
            value: stats.total,
            icon: Ticket,
            color: "text-orange-500",
            bg: "bg-orange-50",
          },
          {
            label: "Open",
            value: stats.open,
            icon: AlertCircle,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "In Progress",
            value: stats.progress,
            icon: Clock,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Resolved",
            value: stats.resolved,
            icon: CheckCircle2,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "Closed",
            value: stats.closed,
            icon: Headphones,
            color: "text-gray-500",
            bg: "bg-gray-100",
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
                  <p className="text-[11px] text-gray-500">
                    {item.label}
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-gray-800">
                    {item.value}
                  </h3>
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

      {/* TICKET TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-4 xl:flex-row xl:items-center">
          <div>
            <h2 className="text-sm font-bold text-gray-800">
              Customer Support Requests
            </h2>
            <p className="mt-1 text-[11px] text-gray-500">
              Showing {filteredTickets.length} support request(s)
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:flex">
            <div className="relative">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tickets..."
                className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[11px] outline-none focus:border-orange-400 sm:w-[190px]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-[11px] outline-none focus:border-orange-400"
            >
              <option value="All">All Status</option>
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-[11px] outline-none focus:border-orange-400"
            >
              <option value="All">All Priority</option>
              {PRIORITY_OPTIONS.map((priority) => (
                <option key={priority} value={priority}>
                  {priority}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-[11px] outline-none focus:border-orange-400"
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "All" ? "All Categories" : category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3] text-[11px] font-bold text-gray-600">
                {[
                  "Ticket ID",
                  "Customer",
                  "Subject",
                  "Category",
                  "Priority",
                  "Date",
                  "Status",
                  "Actions",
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
              {paginatedTickets.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="border border-gray-100 px-4 py-16 text-center"
                  >
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
                      <Headphones size={23} />
                    </div>
                    <p className="mt-3 text-sm font-semibold text-gray-700">
                      No Support Tickets Found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Customer support requests will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedTickets.map((ticket) => (
                  <tr
                    key={getTicketId(ticket)}
                    className="text-[11px] text-gray-600 transition hover:bg-[#f7f9fc]"
                  >
                    <td className="border border-gray-100 px-3 py-3">
                      <span className="font-bold text-[#E96D32]">
                        {getTicketId(ticket)}
                      </span>
                      <p className="mt-1 text-[10px] text-gray-400">
                        {ticket.orderId || "No Order"}
                      </p>
                    </td>

                    <td className="border border-gray-100 px-3 py-3">
                      <p className="font-semibold text-gray-800">
                        {getCustomerName(ticket)}
                      </p>
                      <p className="mt-1 text-[10px] text-gray-400">
                        {getCustomerEmail(ticket) || "No email"}
                      </p>
                    </td>

                    <td className="max-w-[220px] border border-gray-100 px-3 py-3">
                      <p className="truncate font-semibold text-gray-700">
                        {ticket.subject || "No Subject"}
                      </p>
                      <p className="mt-1 truncate text-[10px] text-gray-400">
                        {ticket.description || ""}
                      </p>
                    </td>

                    <td className="border border-gray-100 px-3 py-3">
                      {ticket.category || "General"}
                    </td>

                    <td className="border border-gray-100 px-3 py-3">
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-bold ${getPriorityStyle(
                          ticket.priority
                        )}`}
                      >
                        {ticket.priority || "Low"}
                      </span>
                    </td>

                    <td className="border border-gray-100 px-3 py-3">
                      {getDate(ticket.createdAt)}
                    </td>

                    <td className="border border-gray-100 px-3 py-3">
                      <select
                        value={ticket.status || "Open"}
                        onChange={(e) =>
                          handleStatusChange(ticket, e.target.value)
                        }
                        className={`rounded-md border px-2 py-1.5 text-[10px] font-semibold outline-none ${getStatusStyle(
                          ticket.status
                        )}`}
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="border border-gray-100 px-3 py-3">
                      <button
                        type="button"
                        onClick={() => openDetails(ticket)}
                        title="View and reply"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-100 bg-cyan-50 text-cyan-600 transition hover:bg-cyan-100"
                      >
                        <Eye size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-[11px] text-gray-500">
            Showing{" "}
            {filteredTickets.length === 0
              ? 0
              : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            {" - "}
            {Math.min(
              currentPage * ITEMS_PER_PAGE,
              filteredTickets.length
            )}{" "}
            of {filteredTickets.length} entries
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                className={`h-8 min-w-8 rounded-lg px-2 text-[11px] font-semibold ${
                  currentPage === page
                    ? "bg-[#F0783C] text-white"
                    : "border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1)
                )
              }
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* TICKET DETAILS MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-[850px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-gray-800">
                    Ticket Details
                  </h2>
                  <span className="rounded-md bg-orange-50 px-2 py-1 text-[10px] font-bold text-[#E96D32]">
                    {getTicketId(selectedTicket)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-gray-500">
                  Review the customer's request and send a reply.
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {/* CUSTOMER DETAILS */}
              <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <p className="text-[10px] text-gray-400">Customer</p>
                  <p className="mt-1 text-xs font-semibold text-gray-800">
                    {getCustomerName(selectedTicket)}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400">Email</p>
                  <p className="mt-1 break-all text-xs font-semibold text-gray-800">
                    {getCustomerEmail(selectedTicket) || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400">Order ID</p>
                  <p className="mt-1 text-xs font-semibold text-gray-800">
                    {selectedTicket.orderId || "Not linked"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400">Category</p>
                  <p className="mt-1 text-xs font-semibold text-gray-800">
                    {selectedTicket.category || "General"}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400">Priority</p>
                  <span
                    className={`mt-1 inline-block rounded-md px-2 py-1 text-[10px] font-bold ${getPriorityStyle(
                      selectedTicket.priority
                    )}`}
                  >
                    {selectedTicket.priority || "Low"}
                  </span>
                </div>

                <div>
                  <p className="text-[10px] text-gray-400">Created Date</p>
                  <p className="mt-1 text-xs font-semibold text-gray-800">
                    {getDateTime(selectedTicket.createdAt)}
                  </p>
                </div>
              </div>

              {/* SUBJECT AND DESCRIPTION */}
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <h3 className="text-sm font-bold text-gray-800">
                    {selectedTicket.subject || "Support Request"}
                  </h3>

                  <select
                    value={selectedTicket.status || "Open"}
                    onChange={(e) =>
                      handleStatusChange(selectedTicket, e.target.value)
                    }
                    className={`rounded-lg border px-3 py-2 text-[11px] font-semibold outline-none ${getStatusStyle(
                      selectedTicket.status
                    )}`}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="whitespace-pre-wrap text-xs leading-6 text-gray-600">
                  {selectedTicket.description ||
                    "No description provided."}
                </p>
              </div>

              {/* CONVERSATION */}
              <div className="overflow-hidden rounded-xl border border-gray-200">
                <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3">
                  <MessageSquare size={15} className="text-[#F0783C]" />
                  <h3 className="text-xs font-bold text-gray-800">
                    Conversation
                  </h3>
                  <span className="ml-auto text-[10px] text-gray-400">
                    {getConversationMessages(selectedTicket).length} Messages
                  </span>
                </div>

                <div className="max-h-[300px] space-y-3 overflow-y-auto p-4">
                  {getConversationMessages(selectedTicket).length === 0 ? (
                    <div className="py-8 text-center">
                      <MessageSquare
                        size={25}
                        className="mx-auto text-gray-300"
                      />
                      <p className="mt-2 text-xs text-gray-400">
                        No replies yet. Start the conversation below.
                      </p>
                    </div>
                  ) : (
                    getConversationMessages(selectedTicket).map(
                      (msg, index) => {
                        const isAdmin =
                          msg.sender === "admin" ||
                          msg.sender === "support" ||
                          msg.senderType === "admin" ||
                          msg.role === "admin";

                        return (
                          <div
                            key={msg.id || index}
                            className={`flex ${
                              isAdmin ? "justify-end" : "justify-start"
                            }`}
                          >
                            <div
                              className={`max-w-[85%] rounded-xl px-4 py-3 ${
                                isAdmin
                                  ? "bg-orange-50 text-gray-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              <div className="mb-2 flex items-center gap-2">
                                <span className="text-[10px] font-bold">
                                  {isAdmin
                                    ? msg.senderName || "Support Team"
                                    : msg.senderName ||
                                      getCustomerName(selectedTicket)}
                                </span>
                                <span className="text-[9px] text-gray-400">
                                  {getDateTime(
                                    msg.createdAt || msg.date
                                  )}
                                </span>
                              </div>

                              <p className="whitespace-pre-wrap text-xs leading-5">
                                {msg.message || msg.text || ""}
                              </p>
                            </div>
                          </div>
                        );
                      }
                    )
                  )}
                </div>
              </div>

              {/* REPLY BOX */}
              <div className="rounded-xl border border-gray-200 p-4">
                <label className="mb-2 block text-xs font-bold text-gray-700">
                  Reply to Customer
                </label>

                <textarea
                  rows={4}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write your reply here..."
                  className="w-full resize-none rounded-lg border border-gray-200 p-3 text-xs outline-none focus:border-orange-400"
                />

                <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <p className="text-[10px] text-gray-400">
                    Your reply will be added to the ticket conversation.
                  </p>

                  <button
                    type="button"
                    disabled={!reply.trim() || updating}
                    onClick={handleSendReply}
                    className="flex h-9 items-center justify-center gap-2 rounded-lg bg-[#F0783C] px-4 text-xs font-bold text-white hover:bg-[#e5682d] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Send size={14} />
                    {updating ? "Sending..." : "Send Reply"}
                  </button>
                </div>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end border-t border-gray-200 px-5 py-3">
              <button
                type="button"
                onClick={closeDetails}
                className="h-9 rounded-lg border border-gray-200 px-4 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

