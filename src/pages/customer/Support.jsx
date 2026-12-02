
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Headphones,
  Plus,
  Search,
  MessageSquare,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Eye,
  Send,
  Package,
  ChevronRight,
  LifeBuoy,
  FileText,
  RefreshCw,
  Ticket,
} from "lucide-react";

const TICKET_KEY = "packmate_support_tickets";
const ORDER_KEY = "packmate_orders";

const readJSON = (key, fallback = []) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getUser = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("packmate_user")) ||
      JSON.parse(localStorage.getItem("user")) ||
      {}
    );
  } catch {
    return {};
  }
};

const getOrderId = (order) =>
  String(
    order?.orderId ||
      order?.OrderId ||
      order?.id ||
      order?.orderNumber ||
      ""
  );

const getStatus = (status) => {
  const value = String(status || "Open").toLowerCase();

  if (value === "resolved") {
    return "bg-emerald-50 text-emerald-700";
  }
  if (value === "closed") {
    return "bg-gray-100 text-gray-600";
  }
  if (value === "in progress") {
    return "bg-blue-50 text-blue-700";
  }
  return "bg-orange-50 text-orange-700";
};

const formatDate = (date) => {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const Support = () => {
  const navigate = useNavigate();
  const user = getUser();

  const customerName =
    user?.name ||
    user?.fullName ||
    user?.firstName ||
    user?.username ||
    user?.employeeName ||
    "";

  const customerEmail = String(user?.email || "").toLowerCase();
  const customerId = String(
    user?.customerId || user?.id || user?.userId || ""
  );

  const [tickets, setTickets] = useState([]);
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showCreate, setShowCreate] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const [form, setForm] = useState({
    orderId: "",
    category: "Order Issue",
    subject: "",
    priority: "Normal",
    description: "",
  });

  const [reply, setReply] = useState("");
  const [message, setMessage] = useState("");

  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const isMyRecord = (record) => {
    const email = String(
      record?.customerEmail || record?.email || ""
    ).toLowerCase();

    const id = String(
      record?.customerId || record?.CustomerId || ""
    );

    if (customerEmail && email) {
      return customerEmail === email;
    }

    if (customerId && id) {
      return customerId === id;
    }

    return false;
  };

  const loadData = () => {
    const allTickets = readJSON(TICKET_KEY, []);
    const allOrders = readJSON(ORDER_KEY, []);

    setTickets(
      Array.isArray(allTickets)
        ? allTickets.filter(isMyRecord).sort(
            (a, b) =>
              new Date(b.createdAt || 0) -
              new Date(a.createdAt || 0)
          )
        : []
    );

    setOrders(
      Array.isArray(allOrders)
        ? allOrders.filter(isMyRecord)
        : []
    );
  };

  useEffect(() => {
    loadData();

    const refresh = () => loadData();

    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  const stats = useMemo(
    () => ({
      total: tickets.length,
      open: tickets.filter(
        (t) => String(t.status).toLowerCase() === "open"
      ).length,
      progress: tickets.filter(
        (t) => String(t.status).toLowerCase() === "in progress"
      ).length,
      resolved: tickets.filter(
        (t) =>
          ["resolved", "closed"].includes(
            String(t.status).toLowerCase()
          )
      ).length,
    }),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const text = [
        ticket.ticketId,
        ticket.subject,
        ticket.category,
        ticket.orderId,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());

      const status = String(ticket.status || "Open").toLowerCase();

      const matchesFilter =
        filter === "All" ||
        (filter === "Open" && status === "open") ||
        (filter === "In Progress" && status === "in progress") ||
        (filter === "Resolved" &&
          ["resolved", "closed"].includes(status));

      return matchesSearch && matchesFilter;
    });
  }, [tickets, search, filter]);

  const updateForm = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormError("");
  };

  const createTicket = (e) => {
    e.preventDefault();

    if (!customerEmail && !customerId) {
      setFormError(
        "Customer account details are missing. Please login again."
      );
      return;
    }

    if (!form.subject.trim()) {
      setFormError("Please enter a ticket subject.");
      return;
    }

    if (form.description.trim().length < 10) {
      setFormError(
        "Please describe your issue in at least 10 characters."
      );
      return;
    }

    setSaving(true);

    try {
      const allTickets = readJSON(TICKET_KEY, []);

      const ticketId = `TKT-${Date.now()}`;

      const newTicket = {
        id: ticketId,
        ticketId,
        customer: customerName,
        customerName,
        customerEmail,
        email: customerEmail,
        customerId,
        orderId: form.orderId,
        category: form.category,
        subject: form.subject.trim(),
        priority: form.priority,
        description: form.description.trim(),
        status: "Open",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: [
          {
            id: `MSG-${Date.now()}`,
            sender: "Customer",
            message: form.description.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
      };

      const updated = [newTicket, ...allTickets];

      localStorage.setItem(
        TICKET_KEY,
        JSON.stringify(updated)
      );

      setTickets((prev) => [newTicket, ...prev]);

      setForm({
        orderId: "",
        category: "Order Issue",
        subject: "",
        priority: "Normal",
        description: "",
      });

      setShowCreate(false);
      setMessage(`Support ticket ${ticketId} created successfully.`);
      setTimeout(() => setMessage(""), 3500);
    } catch (error) {
      console.error(error);
      setFormError(
        "Unable to create ticket. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const openTicket = (ticket) => {
    setSelectedTicket(ticket);
    setReply("");
    setShowDetails(true);
  };

  const sendReply = (e) => {
    e.preventDefault();

    if (!reply.trim() || !selectedTicket) return;

    const allTickets = readJSON(TICKET_KEY, []);

    const updatedAll = allTickets.map((ticket) => {
      if (String(ticket.ticketId) !== String(selectedTicket.ticketId)) {
        return ticket;
      }

      const messages = Array.isArray(ticket.messages)
        ? ticket.messages
        : [];

      return {
        ...ticket,
        messages: [
          ...messages,
          {
            id: `MSG-${Date.now()}`,
            sender: "Customer",
            message: reply.trim(),
            createdAt: new Date().toISOString(),
          },
        ],
        updatedAt: new Date().toISOString(),
      };
    });

    localStorage.setItem(
      TICKET_KEY,
      JSON.stringify(updatedAll)
    );

    const updatedTicket = updatedAll.find(
      (t) => String(t.ticketId) === String(selectedTicket.ticketId)
    );

    setSelectedTicket(updatedTicket);
    setTickets(
      updatedAll.filter(isMyRecord).sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      )
    );

    setReply("");
    setMessage("Your message has been added.");
    setTimeout(() => setMessage(""), 2500);
  };

  const filters = ["All", "Open", "In Progress", "Resolved"];

  return (
    <div className="min-h-screen bg-[#f7f8fc] ">
      <div className="mx-auto max-w-[1300px]">
        {/* HEADER */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          {/* <div>
            <h1 className="text-[22px] font-bold text-gray-800">
              Help & Support
            </h1>
            <p className="mt-1 text-[13px] text-gray-500">
              Need help? Create a support ticket and track your issue.
            </p>
          </div> */}

          <button
            onClick={() => setShowCreate(true)}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#f0783c] px-4 text-[12px] font-bold text-white shadow-sm hover:bg-[#e5682d]"
          >
            <Plus size={16} />
            Create Support Ticket
          </button>
        </div>

        {message && (
          <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[12px] font-semibold text-emerald-700">
            {message}
          </div>
        )}

        {/* QUICK HELP */}
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#f0783c]">
              <Package size={20} />
            </div>
            <div>
              <p className="text-[12px] font-bold text-gray-700">
                Order Support
              </p>
              <p className="mt-0.5 text-[11px] text-gray-400">
                Delivery, cancellation and order issues
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <CreditCardIcon />
            </div>
            <div>
              <p className="text-[12px] font-bold text-gray-700">
                Payment Support
              </p>
              <p className="mt-0.5 text-[11px] text-gray-400">
                Payment, refund and billing issues
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <LifeBuoy size={20} />
            </div>
            <div>
              <p className="text-[12px] font-bold text-gray-700">
                General Help
              </p>
              <p className="mt-0.5 text-[11px] text-gray-400">
                Account and other questions
              </p>
            </div>
          </div>
        </div>

        {/* SUMMARY */}
        {/* <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            {
              label: "Total Tickets",
              value: stats.total,
              icon: Ticket,
              color: "text-orange-600",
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
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-xl border border-gray-200 bg-white p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-medium text-gray-500">
                    {item.label}
                  </p>
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.bg} ${item.color}`}
                  >
                    <Icon size={17} />
                  </div>
                </div>
                <p className="mt-2 text-[22px] font-bold text-gray-800">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div> */}

        {/* TICKETS */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-4 py-4">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-[14px] font-bold text-gray-800">
                  My Support Tickets
                </h2>
                <p className="mt-1 text-[11px] text-gray-400">
                  View and manage your support requests.
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search tickets..."
                    className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[12px] outline-none focus:border-orange-400 sm:w-[220px]"
                  />
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-400"
                >
                  {filters.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <button
                  onClick={loadData}
                  className="flex h-9 items-center justify-center gap-2 rounded-lg border border-gray-200 px-3 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  <RefreshCw size={14} />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {filteredTickets.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
                <Headphones size={28} className="text-[#f0783c]" />
              </div>

              <h3 className="text-[15px] font-bold text-gray-700">
                No Support Tickets Found
              </h3>
              <p className="mt-1 max-w-sm text-[12px] text-gray-400">
                You haven't created any support tickets yet. Create a ticket
                if you need assistance.
              </p>

              <button
                onClick={() => setShowCreate(true)}
                className="mt-4 flex items-center gap-2 rounded-lg bg-[#f0783c] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#e5682d]"
              >
                <Plus size={14} />
                Create First Ticket
              </button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#edf0f3] text-[11px] font-bold text-gray-600">
                      <th className="border border-gray-200 px-4 py-3">Ticket ID</th>
                      <th className="border border-gray-200 px-4 py-3">Subject</th>
                      <th className="border border-gray-200 px-4 py-3">Category</th>
                      <th className="border border-gray-200 px-4 py-3">Priority</th>
                      <th className="border border-gray-200 px-4 py-3">Created</th>
                      <th className="border border-gray-200 px-4 py-3">Status</th>
                      <th className="border border-gray-200 px-4 py-3 text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredTickets.map((ticket) => (
                      <tr
                        key={ticket.ticketId}
                        className="text-[12px] text-gray-600 hover:bg-gray-50"
                      >
                        <td className="border border-gray-100 px-4 py-3 font-bold text-[#ea580c]">
                          {ticket.ticketId}
                        </td>
                        <td className="border border-gray-100 px-4 py-3">
                          <p className="font-semibold text-gray-700">
                            {ticket.subject}
                          </p>
                          <p className="mt-1 text-[10px] text-gray-400">
                            Order: {ticket.orderId || "General"}
                          </p>
                        </td>
                        <td className="border border-gray-100 px-4 py-3">
                          {ticket.category}
                        </td>
                        <td className="border border-gray-100 px-4 py-3">
                          <span
                            className={`rounded-md px-2 py-1 text-[10px] font-bold ${
                              ticket.priority === "High"
                                ? "bg-red-50 text-red-600"
                                : ticket.priority === "Low"
                                  ? "bg-gray-100 text-gray-600"
                                  : "bg-blue-50 text-blue-600"
                            }`}
                          >
                            {ticket.priority}
                          </span>
                        </td>
                        <td className="border border-gray-100 px-4 py-3 text-[11px]">
                          {formatDate(ticket.createdAt)}
                        </td>
                        <td className="border border-gray-100 px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatus(
                              ticket.status
                            )}`}
                          >
                            {ticket.status || "Open"}
                          </span>
                        </td>
                        <td className="border border-gray-100 px-4 py-3 text-center">
                          <button
                            onClick={() => openTicket(ticket)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                            title="View Ticket"
                          >
                            <Eye size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-gray-100 md:hidden">
                {filteredTickets.map((ticket) => (
                  <div key={ticket.ticketId} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-[#ea580c]">
                          {ticket.ticketId}
                        </p>
                        <h3 className="mt-1 text-[13px] font-bold text-gray-800">
                          {ticket.subject}
                        </h3>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatus(
                          ticket.status
                        )}`}
                      >
                        {ticket.status || "Open"}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-gray-400">
                      <span>{ticket.category}</span>
                      <span>•</span>
                      <span>{ticket.priority} Priority</span>
                      <span>•</span>
                      <span>{formatDate(ticket.createdAt)}</span>
                    </div>

                    <button
                      onClick={() => openTicket(ticket)}
                      className="mt-3 flex items-center gap-1 text-[11px] font-bold text-[#ea580c]"
                    >
                      View Details
                      <ChevronRight size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* FAQ INFO */}
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-orange-100 bg-orange-50/70 p-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-[#f0783c]">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="text-[12px] font-bold text-gray-800">
                Need help with an existing order?
              </h3>
              <p className="mt-1 text-[11px] text-gray-500">
                Check your order details and delivery status.
              </p>
            </div>
          </div>

          <button
            onClick={() => navigate("/account/orders")}
            className="flex items-center gap-2 text-[12px] font-bold text-[#ea580c]"
          >
            My Orders
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* CREATE TICKET MODAL */}
      {showCreate && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-5">
          <div className="max-h-[92vh] w-full max-w-[620px] overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-[16px] font-bold text-gray-800">
                  Create Support Ticket
                </h2>
                <p className="mt-1 text-[11px] text-gray-400">
                  Tell us how we can help you.
                </p>
              </div>
              <button
                onClick={() => setShowCreate(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={createTicket} className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                    Customer Name
                  </label>
                  <input
                    value={customerName}
                    disabled
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[12px] text-gray-500"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                    Email Address
                  </label>
                  <input
                    value={customerEmail}
                    disabled
                    className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 text-[12px] text-gray-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                  Select Order (Optional)
                </label>
                <select
                  value={form.orderId}
                  onChange={(e) => updateForm("orderId", e.target.value)}
                  className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-400"
                >
                  <option value="">General Query / No Order</option>
                  {orders.map((order, index) => (
                    <option
                      key={`${getOrderId(order)}-${index}`}
                      value={getOrderId(order)}
                    >
                      {getOrderId(order)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                    Issue Category *
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => updateForm("category", e.target.value)}
                    className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-400"
                  >
                    <option>Order Issue</option>
                    <option>Delivery Issue</option>
                    <option>Payment Issue</option>
                    <option>Refund Request</option>
                    <option>Product Issue</option>
                    <option>Return / Replacement</option>
                    <option>Account Issue</option>
                    <option>Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                    Priority *
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => updateForm("priority", e.target.value)}
                    className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-400"
                  >
                    <option>Low</option>
                    <option>Normal</option>
                    <option>High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                  Ticket Subject *
                </label>
                <input
                  value={form.subject}
                  onChange={(e) => updateForm("subject", e.target.value)}
                  placeholder="Example: My order has not arrived"
                  maxLength={100}
                  className="h-10 w-full rounded-lg border border-gray-200 px-3 text-[12px] outline-none focus:border-orange-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
                  Describe Your Issue *
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    updateForm("description", e.target.value)
                  }
                  rows={5}
                  maxLength={1500}
                  placeholder="Please explain your issue in detail..."
                  className="w-full resize-none rounded-lg border border-gray-200 p-3 text-[12px] outline-none focus:border-orange-400"
                />
                <p className="mt-1 text-right text-[10px] text-gray-400">
                  {form.description.length}/1500
                </p>
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-[11px] font-medium text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-[#f0783c] px-5 py-2.5 text-[12px] font-bold text-white hover:bg-[#e5682d] disabled:opacity-60"
                >
                  <Send size={14} />
                  {saving ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TICKET DETAILS MODAL */}
      {showDetails && selectedTicket && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-5">
          <div className="flex max-h-[92vh] w-full max-w-[650px] flex-col overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold text-[#ea580c]">
                  {selectedTicket.ticketId}
                </p>
                <h2 className="mt-1 text-[15px] font-bold text-gray-800">
                  {selectedTicket.subject}
                </h2>
              </div>
              <button
                onClick={() => {
                  setShowDetails(false);
                  setSelectedTicket(null);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-[10px] text-gray-400">Category</p>
                  <p className="mt-1 text-[11px] font-bold text-gray-700">
                    {selectedTicket.category}
                  </p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-[10px] text-gray-400">Priority</p>
                  <p className="mt-1 text-[11px] font-bold text-gray-700">
                    {selectedTicket.priority}
                  </p>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-[10px] text-gray-400">Status</p>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-1 text-[10px] font-bold ${getStatus(
                      selectedTicket.status
                    )}`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>
                <div className="rounded-lg bg-gray-50 p-3">
                  <p className="text-[10px] text-gray-400">Order ID</p>
                  <p className="mt-1 text-[11px] font-bold text-gray-700">
                    {selectedTicket.orderId || "General"}
                  </p>
                </div>
              </div>

              <h3 className="mb-3 text-[12px] font-bold text-gray-700">
                Support Conversation
              </h3>

              <div className="space-y-3">
                {(selectedTicket.messages || []).map((item) => (
                  <div
                    key={item.id}
                    className={`flex ${
                      item.sender === "Customer"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl p-3 ${
                        item.sender === "Customer"
                          ? "rounded-br-sm bg-orange-50"
                          : "rounded-bl-sm bg-gray-100"
                      }`}
                    >
                      <p className="mb-1 text-[10px] font-bold text-gray-500">
                        {item.sender || "Support Team"}
                      </p>
                      <p className="whitespace-pre-wrap text-[12px] leading-5 text-gray-700">
                        {item.message}
                      </p>
                      <p className="mt-2 text-right text-[9px] text-gray-400">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {["resolved", "closed"].includes(
                String(selectedTicket.status).toLowerCase()
              ) ? (
                <div className="mt-5 rounded-lg bg-emerald-50 p-3 text-[11px] text-emerald-700">
                  This ticket is {selectedTicket.status}. Contact support to
                  reopen it if you still need assistance.
                </div>
              ) : (
                <form onSubmit={sendReply} className="mt-5 border-t border-gray-100 pt-4">
                  <label className="mb-2 block text-[11px] font-bold text-gray-600">
                    Add a Message
                  </label>
                  <textarea
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    rows={3}
                    maxLength={1500}
                    placeholder="Write your message..."
                    className="w-full resize-none rounded-lg border border-gray-200 p-3 text-[12px] outline-none focus:border-orange-400"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={!reply.trim()}
                      className="flex items-center gap-2 rounded-lg bg-[#f0783c] px-4 py-2 text-[11px] font-bold text-white hover:bg-[#e5682d] disabled:opacity-50"
                    >
                      <Send size={13} />
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function CreditCardIcon() {
  return <MessageSquare size={20} />;
}

export default Support;
