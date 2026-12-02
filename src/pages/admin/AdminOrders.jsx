
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Package,
  IndianRupee,
  Printer,
  Save,
  CalendarDays,
  UserRound,
  MapPin,
  CreditCard,
  RefreshCw,
} from "lucide-react";

const STORAGE_KEY = "packmate_orders";
const ITEMS_PER_PAGE = 8;

const initialOrders = [
  {
    id: "ORD-2026-1001",
    customer: "Rahul Sharma",
    email: "rahul@gmail.com",
    phone: "9876543210",
    date: "2026-11-20",
    items: [
      { name: "Corrugated Box", quantity: 100, price: 25 },
      { name: "Bubble Wrap", quantity: 5, price: 350 },
    ],
    subtotal: 4250,
    shipping: 150,
    tax: 792,
    total: 5192,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Delivered",
    address: "Sector 18, Noida, Uttar Pradesh",
    notes: "Please deliver during working hours.",
  },
  {
    id: "ORD-2026-1002",
    customer: "Amit Verma",
    email: "amit@gmail.com",
    phone: "9876501234",
    date: "2026-11-21",
    items: [
      { name: "Packaging Tape", quantity: 50, price: 40 },
      { name: "Shipping Bags", quantity: 100, price: 12 },
    ],
    subtotal: 3200,
    shipping: 100,
    tax: 594,
    total: 3894,
    paymentMethod: "Credit Card",
    paymentStatus: "Paid",
    status: "Shipped",
    address: "Laxmi Nagar, Delhi, India",
    notes: "",
  },
  {
    id: "ORD-2026-1003",
    customer: "Priya Singh",
    email: "priya@gmail.com",
    phone: "9876543211",
    date: "2026-11-21",
    items: [
      { name: "Kraft Paper Box", quantity: 200, price: 18 },
    ],
    subtotal: 3600,
    shipping: 120,
    tax: 670,
    total: 4390,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Processing",
    address: "Gurgaon, Haryana, India",
    notes: "Call before delivery.",
  },
  {
    id: "ORD-2026-1004",
    customer: "Vikas Kumar",
    email: "vikas@gmail.com",
    phone: "9876501235",
    date: "2026-11-22",
    items: [
      { name: "Bubble Wrap", quantity: 10, price: 350 },
      { name: "Packaging Tape", quantity: 20, price: 40 },
    ],
    subtotal: 4300,
    shipping: 150,
    tax: 801,
    total: 5251,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Pending",
    address: "Jaipur, Rajasthan, India",
    notes: "",
  },
  {
    id: "ORD-2026-1005",
    customer: "Neha Gupta",
    email: "neha@gmail.com",
    phone: "9876501236",
    date: "2026-11-22",
    items: [
      { name: "Shipping Bags", quantity: 250, price: 12 },
    ],
    subtotal: 3000,
    shipping: 100,
    tax: 558,
    total: 3658,
    paymentMethod: "Net Banking",
    paymentStatus: "Paid",
    status: "Cancelled",
    address: "Indore, Madhya Pradesh, India",
    notes: "Customer requested cancellation.",
  },
  {
    id: "ORD-2026-1006",
    customer: "Rohit Mehta",
    email: "rohit@gmail.com",
    phone: "9876501237",
    date: "2026-11-23",
    items: [
      { name: "Corrugated Box", quantity: 300, price: 25 },
    ],
    subtotal: 7500,
    shipping: 200,
    tax: 1386,
    total: 9086,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Processing",
    address: "Mumbai, Maharashtra, India",
    notes: "",
  },
  {
    id: "ORD-2026-1007",
    customer: "Anjali Patel",
    email: "anjali@gmail.com",
    phone: "9876501238",
    date: "2026-11-23",
    items: [
      { name: "Kraft Paper Box", quantity: 100, price: 18 },
      { name: "Packaging Tape", quantity: 30, price: 40 },
    ],
    subtotal: 3000,
    shipping: 120,
    tax: 562,
    total: 3682,
    paymentMethod: "Cash on Delivery",
    paymentStatus: "Pending",
    status: "Pending",
    address: "Ahmedabad, Gujarat, India",
    notes: "",
  },
  {
    id: "ORD-2026-1008",
    customer: "Sandeep Yadav",
    email: "sandeep@gmail.com",
    phone: "9876501239",
    date: "2026-11-24",
    items: [
      { name: "Bubble Wrap", quantity: 5, price: 350 },
    ],
    subtotal: 1750,
    shipping: 100,
    tax: 333,
    total: 2183,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    status: "Shipped",
    address: "Lucknow, Uttar Pradesh, India",
    notes: "",
  },
  {
    id: "ORD-2026-1009",
    customer: "Karan Malhotra",
    email: "karan@gmail.com",
    phone: "9876501240",
    date: "2026-11-24",
    items: [
      { name: "Shipping Bags", quantity: 500, price: 12 },
    ],
    subtotal: 6000,
    shipping: 200,
    tax: 1116,
    total: 7316,
    paymentMethod: "Credit Card",
    paymentStatus: "Paid",
    status: "Delivered",
    address: "Chandigarh, India",
    notes: "",
  },
];

const formatPrice = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDate = (date) => {
  if (!date) return "-";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Processing: "bg-blue-50 text-blue-700 border-blue-200",
  Shipped: "bg-purple-50 text-purple-700 border-purple-200",
  Delivered: "bg-teal-50 text-teal-700 border-teal-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

const paymentStyles = {
  Paid: "bg-teal-50 text-teal-700 border-teal-200",
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Failed: "bg-red-50 text-red-700 border-red-200",
  Refunded: "bg-gray-100 text-gray-600 border-gray-200",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold ${
        statusStyles[status] || "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {status}
    </span>
  );
}

function PaymentBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold ${
        paymentStyles[status] || "bg-gray-100 text-gray-600 border-gray-200"
      }`}
    >
      {status}
    </span>
  );
}

export default function AdminOrders() {
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : initialOrders;
      }
      return initialOrders;
    } catch {
      return initialOrders;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    status: "Pending",
    paymentStatus: "Pending",
  });

  const [filterOpen, setFilterOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      pending: orders.filter((o) => o.status === "Pending").length,
      processing: orders.filter((o) => o.status === "Processing").length,
      shipped: orders.filter((o) => o.status === "Shipped").length,
      delivered: orders.filter((o) => o.status === "Delivered").length,
      cancelled: orders.filter((o) => o.status === "Cancelled").length,
      revenue: orders
        .filter((o) => o.paymentStatus === "Paid" && o.status !== "Cancelled")
        .reduce((sum, o) => sum + Number(o.total || 0), 0),
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        String(order.id || "").toLowerCase().includes(searchText) ||
        String(order.customer || "").toLowerCase().includes(searchText) ||
        String(order.email || "").toLowerCase().includes(searchText) ||
        String(order.phone || "").includes(searchText);

      const matchesStatus =
        statusFilter === "All" || order.status === statusFilter;

      const matchesPayment =
        paymentFilter === "All" || order.paymentStatus === paymentFilter;

      const matchesDate = !dateFilter || order.date === dateFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesPayment &&
        matchesDate
      );
    });
  }, [orders, search, statusFilter, paymentFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ITEMS_PER_PAGE)
  );

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, paymentFilter, dateFilter]);

  const openView = (order) => {
    setSelectedOrder(order);
    setViewOpen(true);
  };

  const openEdit = (order) => {
    setSelectedOrder(order);
    setEditForm({
      status: order.status,
      paymentStatus: order.paymentStatus,
    });
    setEditOpen(true);
  };

  const saveOrderUpdate = () => {
    if (!selectedOrder) return;

    setOrders((prev) =>
      prev.map((order) =>
        order.id === selectedOrder.id
          ? {
              ...order,
              status: editForm.status,
              paymentStatus: editForm.paymentStatus,
            }
          : order
      )
    );

    setEditOpen(false);
    setSelectedOrder(null);
  };

  const exportCSV = () => {
    const headers = [
      "Order ID",
      "Customer",
      "Email",
      "Phone",
      "Date",
      "Items",
      "Total",
      "Payment Method",
      "Payment Status",
      "Order Status",
    ];

    const rows = filteredOrders.map((order) => [
      order.id,
      order.customer,
      order.email,
      order.phone,
      order.date,
      (order.items || [])
        .map((item) => `${item.name} x ${item.quantity}`)
        .join("; "),
      order.total,
      order.paymentMethod,
      order.paymentStatus,
      order.status,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "packmate-orders.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const printInvoice = (order) => {
    const invoiceWindow = window.open("", "_blank");

    if (!invoiceWindow) {
      alert("Please allow pop-ups to print the invoice.");
      return;
    }

    const items = (order.items || [])
      .map(
        (item, index) => `
          <tr>
            <td>${index + 1}</td>
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>₹${Number(item.price).toLocaleString("en-IN")}</td>
            <td>₹${(item.quantity * item.price).toLocaleString("en-IN")}</td>
          </tr>
        `
      )
      .join("");

    invoiceWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Invoice ${order.id}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 35px; color: #222; }
          .top { display: flex; justify-content: space-between; align-items: flex-start; }
          h1 { margin: 0 0 6px; color: #ea580c; }
          h2 { margin-top: 30px; }
          .muted { color: #666; font-size: 13px; }
          table { width: 100%; border-collapse: collapse; margin-top: 25px; }
          th, td { border: 1px solid #ddd; padding: 11px; text-align: left; }
          th { background: #f3f4f6; }
          .totals { width: 300px; margin-left: auto; margin-top: 25px; }
          .totals div { display: flex; justify-content: space-between; padding: 6px; }
          .grand { border-top: 2px solid #222; font-size: 18px; font-weight: bold; }
          @media print { button { display: none; } }
        </style>
      </head>
      <body>
        <div class="top">
          <div>
            <h1>PackMate</h1>
            <div class="muted">Order Invoice</div>
          </div>
          <div>
            <strong>${order.id}</strong><br/>
            <span class="muted">${formatDate(order.date)}</span>
          </div>
        </div>

        <h2>Bill To</h2>
        <strong>${order.customer}</strong><br/>
        ${order.email}<br/>
        ${order.phone}<br/>
        ${order.address}

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>${items}</tbody>
        </table>

        <div class="totals">
          <div><span>Subtotal</span><strong>${formatPrice(order.subtotal)}</strong></div>
          <div><span>Shipping</span><strong>${formatPrice(order.shipping)}</strong></div>
          <div><span>Tax</span><strong>${formatPrice(order.tax)}</strong></div>
          <div class="grand"><span>Total</span><strong>${formatPrice(order.total)}</strong></div>
        </div>

        <p class="muted">Payment Method: ${order.paymentMethod}</p>
        <p class="muted">Payment Status: ${order.paymentStatus}</p>
        <p style="margin-top:40px;text-align:center">Thank you for shopping with PackMate!</p>

        <script>window.onload = () => window.print();<\/script>
      </body>
      </html>
    `);

    invoiceWindow.document.close();
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setPaymentFilter("All");
    setDateFilter("");
  };

  const closeModals = () => {
    setViewOpen(false);
    setEditOpen(false);
    setSelectedOrder(null);
  };

  const inputClass =
    "w-full rounded-md border border-[#dce1e8] bg-white px-3 py-2 text-[13px] text-gray-700 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

  const dark = document.documentElement.classList.contains("dark");

  return (
    <div className="min-h-screen bg-[#f5f7fb] ">
      {/* PAGE HEADER */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[22px] font-bold text-gray-800">
            Orders Management
          </h1>
          <p className="mt-1 text-[12px] text-gray-500">
            Manage, track and process all customer orders.
          </p>
        </div>

        <button
          onClick={exportCSV}
          className="flex items-center justify-center gap-2 rounded-md bg-[#f0783c] px-4 py-2.5 text-[12px] font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          <Download size={15} />
          Export CSV
        </button>
      </div>

      {/* STATS */}
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            title: "Total Orders",
            value: stats.total,
            icon: ShoppingBag,
            color: "bg-orange-50 text-orange-600",
          },
          {
            title: "Pending Orders",
            value: stats.pending,
            icon: Clock,
            color: "bg-amber-50 text-amber-600",
          },
          {
            title: "Processing",
            value: stats.processing,
            icon: RefreshCw,
            color: "bg-blue-50 text-blue-600",
          },
          {
            title: "Delivered",
            value: stats.delivered,
            icon: CheckCircle2,
            color: "bg-teal-50 text-teal-600",
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-lg border border-[#e3e7ed] bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-medium text-gray-500">
                  {item.title}
                </p>
                <div className={`rounded-md p-2 ${item.color}`}>
                  <Icon size={17} />
                </div>
              </div>
              <h2 className="mt-2 text-[22px] font-bold text-gray-800">
                {item.value}
              </h2>
            </div>
          );
        })}
      </div>

      {/* REVENUE SUMMARY */}
      <div className="mb-5 flex flex-col justify-between gap-2 rounded-lg border border-[#e3e7ed] bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-md bg-green-50 p-2 text-green-600">
            <IndianRupee size={18} />
          </div>
          <div>
            <p className="text-[11px] text-gray-500">
              Paid Orders Revenue
            </p>
            <p className="text-[19px] font-bold text-gray-800">
              {formatPrice(stats.revenue)}
            </p>
          </div>
        </div>

        <div className="flex gap-4 text-[11px] text-gray-500">
          <span>
            Shipped: <b className="text-purple-600">{stats.shipped}</b>
          </span>
          <span>
            Cancelled: <b className="text-red-600">{stats.cancelled}</b>
          </span>
        </div>
      </div>

      {/* TABLE CARD */}
      <div className="overflow-hidden rounded-lg border border-[#dce1e8] bg-white shadow-sm">
        {/* TOOLBAR */}
        <div className="flex flex-col gap-3 border-b border-[#e3e7ed] p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-[300px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order, customer, email..."
              className="w-full rounded-md border border-[#dce1e8] py-2 pl-9 pr-3 text-[12px] outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-[#dce1e8] bg-white px-2.5 py-2 text-[12px] text-gray-600 outline-none focus:border-orange-400"
            >
              <option value="All">All Orders</option>
              <option value="Pending">Pending</option>
              <option value="Processing">Processing</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="rounded-md border border-[#dce1e8] bg-white px-2.5 py-2 text-[12px] text-gray-600 outline-none focus:border-orange-400"
            >
              <option value="All">All Payments</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Failed">Failed</option>
              <option value="Refunded">Refunded</option>
            </select>

            <div className="relative">
              <CalendarDays
                size={14}
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="rounded-md border border-[#dce1e8] bg-white py-2 pl-8 pr-2 text-[11px] text-gray-600 outline-none focus:border-orange-400"
              />
            </div>

            <button
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-md border border-[#dce1e8] px-3 py-2 text-[11px] font-medium text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={13} />
              Reset
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3]">
                {[
                  "Order ID",
                  "Customer",
                  "Order Date",
                  "Items",
                  "Total Amount",
                  "Payment",
                  "Order Status",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="border border-[#dce1e8] px-3 py-3 text-[11px] font-bold text-gray-600"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {paginatedOrders.length > 0 ? (
                paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="transition hover:bg-[#f7f9fc]"
                  >
                    <td className="border border-[#dce1e8] px-3 py-3">
                      <span className="text-[12px] font-bold text-orange-600">
                        {order.id}
                      </span>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <p className="text-[12px] font-semibold text-gray-700">
                        {order.customer}
                      </p>
                      <p className="mt-0.5 text-[10px] text-gray-400">
                        {order.email}
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] text-gray-600">
                      {formatDate(order.date)}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] text-gray-600">
                      {(order.items || []).reduce(
                        (sum, item) => sum + Number(item.quantity || 0),
                        0
                      )}{" "}
                      pcs
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-bold text-gray-700">
                      {formatPrice(order.total)}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <PaymentBadge status={order.paymentStatus} />
                      <p className="mt-1 text-[10px] text-gray-400">
                        {order.paymentMethod}
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <StatusBadge status={order.status} />
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          title="View Order"
                          onClick={() => openView(order)}
                          className="flex h-7 w-7 items-center justify-center rounded-md bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          title="Update Order"
                          onClick={() => openEdit(order)}
                          className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-50 text-orange-600 hover:bg-orange-100"
                        >
                          <RefreshCw size={14} />
                        </button>

                        <button
                          title="Print Invoice"
                          onClick={() => printInvoice(order)}
                          className="flex h-7 w-7 items-center justify-center rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200"
                        >
                          <Printer size={14} />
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
                    <ShoppingBag
                      size={34}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="text-[13px] font-semibold text-gray-600">
                      No Orders Found
                    </p>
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
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#e3e7ed] px-4 py-3 sm:flex-row">
          <p className="text-[11px] text-gray-500">
            Showing{" "}
            <b>
              {filteredOrders.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </b>{" "}
            -{" "}
            <b>
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredOrders.length
              )}
            </b>{" "}
            of <b>{filteredOrders.length}</b> entries
          </p>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#dce1e8] text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`h-7 min-w-7 rounded-md px-2 text-[11px] font-semibold ${
                    currentPage === page
                      ? "bg-[#f0783c] text-white"
                      : "border border-[#dce1e8] text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {page}
                </button>
              )
            )}

            <button
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
              className="flex h-7 w-7 items-center justify-center rounded-md border border-[#dce1e8] text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* VIEW ORDER MODAL */}
      {viewOpen && selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3"
          onClick={closeModals}
        >
          <div
            className="max-h-[92vh] w-full max-w-[700px] overflow-y-auto rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-[16px] font-bold text-gray-800">
                  Order Details
                </h2>
                <p className="mt-1 text-[11px] text-orange-600">
                  {selectedOrder.id}
                </p>
              </div>

              <button
                onClick={closeModals}
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <UserRound size={15} />
                    <span className="text-[11px] font-semibold">
                      Customer Information
                    </span>
                  </div>
                  <p className="text-[13px] font-bold text-gray-800">
                    {selectedOrder.customer}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {selectedOrder.email}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {selectedOrder.phone}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <MapPin size={15} />
                    <span className="text-[11px] font-semibold">
                      Delivery Address
                    </span>
                  </div>
                  <p className="text-[12px] leading-5 text-gray-700">
                    {selectedOrder.address || "Address not available"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-[13px] font-bold text-gray-800">
                  Ordered Products
                </h3>

                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full min-w-[400px] text-left">
                    <thead className="bg-[#edf0f3]">
                      <tr>
                        {["Product", "Qty", "Price", "Amount"].map((h) => (
                          <th
                            key={h}
                            className="px-3 py-2.5 text-[11px] font-bold text-gray-600"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(selectedOrder.items || []).map((item, index) => (
                        <tr key={index} className="border-t border-gray-200">
                          <td className="px-3 py-3 text-[12px] font-medium text-gray-700">
                            {item.name}
                          </td>
                          <td className="px-3 py-3 text-[12px] text-gray-600">
                            {item.quantity}
                          </td>
                          <td className="px-3 py-3 text-[12px] text-gray-600">
                            {formatPrice(item.price)}
                          </td>
                          <td className="px-3 py-3 text-[12px] font-semibold text-gray-700">
                            {formatPrice(item.quantity * item.price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-3">
                  <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                    Payment Information
                  </h3>
                  <div className="space-y-2 text-[11px]">
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Payment Method</span>
                      <b className="text-gray-700">
                        {selectedOrder.paymentMethod}
                      </b>
                    </p>
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Payment Status</span>
                      <PaymentBadge status={selectedOrder.paymentStatus} />
                    </p>
                    <p className="flex justify-between gap-2">
                      <span className="text-gray-500">Order Date</span>
                      <b className="text-gray-700">
                        {formatDate(selectedOrder.date)}
                      </b>
                    </p>
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 p-3">
                  <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                    Order Summary
                  </h3>
                  <div className="space-y-2 text-[11px]">
                    <p className="flex justify-between">
                      <span className="text-gray-500">Subtotal</span>
                      <b>{formatPrice(selectedOrder.subtotal)}</b>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-500">Shipping</span>
                      <b>{formatPrice(selectedOrder.shipping)}</b>
                    </p>
                    <p className="flex justify-between">
                      <span className="text-gray-500">Tax</span>
                      <b>{formatPrice(selectedOrder.tax)}</b>
                    </p>
                    <div className="flex justify-between border-t border-gray-200 pt-2 text-[14px]">
                      <b>Total</b>
                      <b className="text-orange-600">
                        {formatPrice(selectedOrder.total)}
                      </b>
                    </div>
                  </div>
                </div>
              </div>

              {selectedOrder.notes && (
                <div className="rounded-lg bg-orange-50 p-3">
                  <p className="text-[11px] font-bold text-orange-700">
                    Order Notes
                  </p>
                  <p className="mt-1 text-[12px] text-gray-600">
                    {selectedOrder.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 px-5 py-4">
              <button
                onClick={() => printInvoice(selectedOrder)}
                className="flex items-center gap-2 rounded-md border border-gray-300 px-3 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                <Printer size={14} />
                Print Invoice
              </button>
              <button
                onClick={() => {
                  setViewOpen(false);
                  openEdit(selectedOrder);
                }}
                className="rounded-md bg-[#f0783c] px-4 py-2 text-[12px] font-semibold text-white hover:bg-orange-600"
              >
                Update Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPDATE ORDER MODAL */}
      {editOpen && selectedOrder && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3"
          onClick={closeModals}
        >
          <div
            className="w-full max-w-[430px] rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-[15px] font-bold text-gray-800">
                  Update Order
                </h2>
                <p className="mt-1 text-[11px] text-orange-600">
                  {selectedOrder.id}
                </p>
              </div>
              <button
                onClick={closeModals}
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={17} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Order Status
                </label>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      status: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-semibold text-gray-700">
                  Payment Status
                </label>
                <select
                  value={editForm.paymentStatus}
                  onChange={(e) =>
                    setEditForm((prev) => ({
                      ...prev,
                      paymentStatus: e.target.value,
                    }))
                  }
                  className={inputClass}
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                  <option value="Failed">Failed</option>
                  <option value="Refunded">Refunded</option>
                </select>
              </div>

              <div className="rounded-md bg-blue-50 p-3 text-[11px] leading-5 text-blue-700">
                Updating these fields will save the changes in your browser's
                local storage.
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-200 px-5 py-4">
              <button
                onClick={closeModals}
                className="rounded-md border border-gray-300 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={saveOrderUpdate}
                className="flex items-center gap-2 rounded-md bg-[#f0783c] px-4 py-2 text-[12px] font-semibold text-white hover:bg-orange-600"
              >
                <Save size={14} />
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
