
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  Users,
  UserCheck,
  UserX,
  UserPlus,
  ShoppingBag,
  IndianRupee,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  ShieldCheck,
  ShieldBan,
  RefreshCw,
  Package,
} from "lucide-react";

const STORAGE_KEY = "packmate_customers";
const ITEMS_PER_PAGE = 8;

const initialCustomers = [
  {
    id: "CUS-1001",
    name: "Rahul Sharma",
    email: "rahul@gmail.com",
    phone: "9876543210",
    type: "Wholesale",
    status: "Active",
    joined: "2026-11-20",
    address: "Sector 18, Noida, Uttar Pradesh, India",
    company: "Sharma Packaging",
    totalOrders: 12,
    totalSpent: 28500,
    orders: [
      { id: "ORD-2026-1001", date: "2026-11-20", amount: 5192, status: "Delivered" },
      { id: "ORD-2026-0982", date: "2026-11-12", amount: 8500, status: "Delivered" },
      { id: "ORD-2026-0951", date: "2026-11-05", amount: 4200, status: "Shipped" },
    ],
  },
  {
    id: "CUS-1002",
    name: "Amit Verma",
    email: "amit@gmail.com",
    phone: "9876501234",
    type: "Retail",
    status: "Active",
    joined: "2026-11-19",
    address: "Laxmi Nagar, Delhi, India",
    company: "",
    totalOrders: 5,
    totalSpent: 12400,
    orders: [
      { id: "ORD-2026-1002", date: "2026-11-21", amount: 3894, status: "Shipped" },
      { id: "ORD-2026-0910", date: "2026-10-28", amount: 2500, status: "Delivered" },
    ],
  },
  {
    id: "CUS-1003",
    name: "Priya Singh",
    email: "priya@gmail.com",
    phone: "9876501235",
    type: "Wholesale",
    status: "Active",
    joined: "2026-11-18",
    address: "Gurgaon, Haryana, India",
    company: "PS Traders",
    totalOrders: 18,
    totalSpent: 45600,
    orders: [
      { id: "ORD-2026-1003", date: "2026-11-21", amount: 4390, status: "Processing" },
      { id: "ORD-2026-0880", date: "2026-10-20", amount: 9200, status: "Delivered" },
    ],
  },
  {
    id: "CUS-1004",
    name: "Vikas Kumar",
    email: "vikas@gmail.com",
    phone: "9876501236",
    type: "Retail",
    status: "Inactive",
    joined: "2026-10-15",
    address: "Jaipur, Rajasthan, India",
    company: "",
    totalOrders: 2,
    totalSpent: 3500,
    orders: [
      { id: "ORD-2026-1004", date: "2026-11-22", amount: 5251, status: "Pending" },
    ],
  },
  {
    id: "CUS-1005",
    name: "Neha Gupta",
    email: "neha@gmail.com",
    phone: "9876501237",
    type: "Wholesale",
    status: "Active",
    joined: "2026-10-10",
    address: "Indore, Madhya Pradesh, India",
    company: "Gupta Enterprises",
    totalOrders: 9,
    totalSpent: 19800,
    orders: [
      { id: "ORD-2026-1005", date: "2026-11-22", amount: 3658, status: "Cancelled" },
      { id: "ORD-2026-0820", date: "2026-10-10", amount: 6200, status: "Delivered" },
    ],
  },
  {
    id: "CUS-1006",
    name: "Rohit Mehta",
    email: "rohit@gmail.com",
    phone: "9876501238",
    type: "Retail",
    status: "Blocked",
    joined: "2026-09-22",
    address: "Mumbai, Maharashtra, India",
    company: "",
    totalOrders: 3,
    totalSpent: 7600,
    orders: [
      { id: "ORD-2026-1006", date: "2026-11-23", amount: 9086, status: "Processing" },
    ],
  },
  {
    id: "CUS-1007",
    name: "Anjali Patel",
    email: "anjali@gmail.com",
    phone: "9876501239",
    type: "Wholesale",
    status: "Active",
    joined: "2026-11-10",
    address: "Ahmedabad, Gujarat, India",
    company: "Patel Distributors",
    totalOrders: 7,
    totalSpent: 15400,
    orders: [
      { id: "ORD-2026-1007", date: "2026-11-23", amount: 3682, status: "Pending" },
    ],
  },
  {
    id: "CUS-1008",
    name: "Sandeep Yadav",
    email: "sandeep@gmail.com",
    phone: "9876501240",
    type: "Retail",
    status: "Active",
    joined: "2026-11-05",
    address: "Lucknow, Uttar Pradesh, India",
    company: "",
    totalOrders: 4,
    totalSpent: 9800,
    orders: [
      { id: "ORD-2026-1008", date: "2026-11-24", amount: 2183, status: "Shipped" },
    ],
  },
  {
    id: "CUS-1009",
    name: "Karan Malhotra",
    email: "karan@gmail.com",
    phone: "9876501241",
    type: "Wholesale",
    status: "Active",
    joined: "2026-08-15",
    address: "Chandigarh, India",
    company: "KM Packaging",
    totalOrders: 21,
    totalSpent: 58700,
    orders: [
      { id: "ORD-2026-1009", date: "2026-11-24", amount: 7316, status: "Delivered" },
    ],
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
  Active: "bg-teal-50 text-teal-700 border-teal-200",
  Inactive: "bg-gray-100 text-gray-600 border-gray-200",
  Blocked: "bg-red-50 text-red-700 border-red-200",
};

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-md border px-2 py-1 text-[11px] font-semibold ${
        statusStyles[status] || statusStyles.Inactive
      }`}
    >
      {status}
    </span>
  );
}

function TypeBadge({ type }) {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-1 text-[11px] font-semibold ${
        type === "Wholesale"
          ? "bg-purple-50 text-purple-700"
          : "bg-blue-50 text-blue-700"
      }`}
    >
      {type}
    </span>
  );
}

function getInitials(name) {
  return String(name || "Customer")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export default function Customers() {
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : initialCustomers;
      }

      return initialCustomers;
    } catch {
      return initialCustomers;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [confirmCustomer, setConfirmCustomer] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
  }, [customers]);

  const stats = useMemo(() => {
    const today = new Date();
    const monthAgo = new Date(today);
    monthAgo.setDate(today.getDate() - 30);

    const newCustomers = customers.filter((customer) => {
      if (!customer.joined) return false;

      const joined = new Date(`${customer.joined}T00:00:00`);
      return joined >= monthAgo && joined <= today;
    }).length;

    return {
      total: customers.length,
      active: customers.filter((c) => c.status === "Active").length,
      inactive: customers.filter(
        (c) => c.status === "Inactive" || c.status === "Blocked"
      ).length,
      new: newCustomers,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        String(customer.id || "").toLowerCase().includes(searchText) ||
        String(customer.name || "").toLowerCase().includes(searchText) ||
        String(customer.email || "").toLowerCase().includes(searchText) ||
        String(customer.phone || "").includes(searchText) ||
        String(customer.company || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "All" || customer.status === statusFilter;

      const matchesType =
        typeFilter === "All" || customer.type === typeFilter;

      const matchesDate = !dateFilter || customer.joined === dateFilter;

      return matchesSearch && matchesStatus && matchesType && matchesDate;
    });
  }, [customers, search, statusFilter, typeFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE)
  );

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, typeFilter, dateFilter]);

  const openView = (customer) => {
    setSelectedCustomer(customer);
    setViewOpen(true);
  };

  const toggleCustomerStatus = (customer) => {
    const nextStatus =
      customer.status === "Blocked" ? "Active" : "Blocked";

    setCustomers((prev) =>
      prev.map((item) =>
        item.id === customer.id
          ? { ...item, status: nextStatus }
          : item
      )
    );

    setConfirmCustomer(null);

    if (selectedCustomer?.id === customer.id) {
      setSelectedCustomer((prev) => ({
        ...prev,
        status: nextStatus,
      }));
    }
  };

  const exportCSV = () => {
    const headers = [
      "Customer ID",
      "Name",
      "Email",
      "Phone",
      "Customer Type",
      "Status",
      "Joined Date",
      "Total Orders",
      "Total Spent",
      "Company",
      "Address",
    ];

    const rows = filteredCustomers.map((customer) => [
      customer.id,
      customer.name,
      customer.email,
      customer.phone,
      customer.type,
      customer.status,
      customer.joined,
      customer.totalOrders,
      customer.totalSpent,
      customer.company,
      customer.address,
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
    link.download = "packmate-customers.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setTypeFilter("All");
    setDateFilter("");
  };

  const closeView = () => {
    setViewOpen(false);
    setSelectedCustomer(null);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb] ">
      {/* PAGE HEADER */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[22px] font-bold text-gray-800">
            Customers Management
          </h1>
          <p className="mt-1 text-[12px] text-gray-500">
            View and manage all registered PackMate customers.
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
            title: "Total Customers",
            value: stats.total,
            icon: Users,
            color: "bg-orange-50 text-orange-600",
          },
          {
            title: "Active Customers",
            value: stats.active,
            icon: UserCheck,
            color: "bg-teal-50 text-teal-600",
          },
          {
            title: "Inactive / Blocked",
            value: stats.inactive,
            icon: UserX,
            color: "bg-red-50 text-red-600",
          },
          {
            title: "New Customers",
            value: stats.new,
            icon: UserPlus,
            color: "bg-blue-50 text-blue-600",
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

      {/* TABLE */}
      <div className="overflow-hidden rounded-lg border border-[#dce1e8] bg-white shadow-sm">
        {/* TOOLBAR */}
        <div className="flex flex-col gap-3 border-b border-[#e3e7ed] p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-[300px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="w-full rounded-md border border-[#dce1e8] py-2 pl-9 pr-3 text-[12px] outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-md border border-[#dce1e8] bg-white px-2.5 py-2 text-[12px] text-gray-600 outline-none focus:border-orange-400"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Blocked">Blocked</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-md border border-[#dce1e8] bg-white px-2.5 py-2 text-[12px] text-gray-600 outline-none focus:border-orange-400"
            >
              <option value="All">All Types</option>
              <option value="Retail">Retail</option>
              <option value="Wholesale">Wholesale</option>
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

        {/* TABLE CONTENT */}
        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3]">
                {[
                  "Customer",
                  "Contact",
                  "Customer Type",
                  "Joined Date",
                  "Total Orders",
                  "Total Spent",
                  "Status",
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
              {paginatedCustomers.length > 0 ? (
                paginatedCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-[#f7f9fc]"
                  >
                    <td className="border border-[#dce1e8] px-3 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[12px] font-bold text-orange-700">
                          {getInitials(customer.name)}
                        </div>
                        <div>
                          <p className="text-[12px] font-semibold text-gray-700">
                            {customer.name}
                          </p>
                          <p className="mt-0.5 text-[10px] text-gray-400">
                            {customer.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <p className="text-[12px] text-gray-700">
                        {customer.email}
                      </p>
                      <p className="mt-0.5 text-[10px] text-gray-400">
                        {customer.phone}
                      </p>
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <TypeBadge type={customer.type} />
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] text-gray-600">
                      {formatDate(customer.joined)}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-semibold text-gray-700">
                      {customer.totalOrders || 0}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3 text-[12px] font-bold text-gray-700">
                      {formatPrice(customer.totalSpent)}
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <StatusBadge status={customer.status} />
                    </td>

                    <td className="border border-[#dce1e8] px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          title="View Customer"
                          onClick={() => openView(customer)}
                          className="flex h-7 w-7 items-center justify-center rounded-md bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                        >
                          <Eye size={14} />
                        </button>

                        <button
                          title={
                            customer.status === "Blocked"
                              ? "Unblock Customer"
                              : "Block Customer"
                          }
                          onClick={() => setConfirmCustomer(customer)}
                          className={`flex h-7 w-7 items-center justify-center rounded-md ${
                            customer.status === "Blocked"
                              ? "bg-teal-50 text-teal-600 hover:bg-teal-100"
                              : "bg-red-50 text-red-600 hover:bg-red-100"
                          }`}
                        >
                          {customer.status === "Blocked" ? (
                            <ShieldCheck size={14} />
                          ) : (
                            <ShieldBan size={14} />
                          )}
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
                    <Users
                      size={34}
                      className="mx-auto mb-2 text-gray-300"
                    />
                    <p className="text-[13px] font-semibold text-gray-600">
                      No Customers Found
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
              {filteredCustomers.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
            </b>{" "}
            -{" "}
            <b>
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredCustomers.length
              )}
            </b>{" "}
            of <b>{filteredCustomers.length}</b> entries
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

      {/* CUSTOMER DETAILS MODAL */}
      {viewOpen && selectedCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3"
          onClick={closeView}
        >
          <div
            className="max-h-[92vh] w-full max-w-[680px] overflow-y-auto rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-[16px] font-bold text-gray-800">
                  Customer Details
                </h2>
                <p className="mt-1 text-[11px] text-orange-600">
                  {selectedCustomer.id}
                </p>
              </div>

              <button
                onClick={closeView}
                className="rounded-md p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* PROFILE */}
              <div className="flex flex-col justify-between gap-3 rounded-lg border border-gray-200 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-lg font-bold text-orange-700">
                    {getInitials(selectedCustomer.name)}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-gray-800">
                      {selectedCustomer.name}
                    </h3>
                    <p className="mt-1 text-[11px] text-gray-500">
                      {selectedCustomer.email}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      <TypeBadge type={selectedCustomer.type} />
                      <StatusBadge status={selectedCustomer.status} />
                    </div>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-[11px] text-gray-500">Customer Since</p>
                  <p className="mt-1 text-[12px] font-semibold text-gray-700">
                    {formatDate(selectedCustomer.joined)}
                  </p>
                </div>
              </div>

              {/* CONTACT */}
              <div>
                <h3 className="mb-2 text-[13px] font-bold text-gray-800">
                  Contact Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-gray-200 p-3">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Mail size={15} />
                      <span className="text-[11px]">Email Address</span>
                    </div>
                    <p className="mt-2 break-all text-[12px] font-semibold text-gray-700">
                      {selectedCustomer.email}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 p-3">
                    <div className="flex items-center gap-2 text-gray-400">
                      <Phone size={15} />
                      <span className="text-[11px]">Mobile Number</span>
                    </div>
                    <p className="mt-2 text-[12px] font-semibold text-gray-700">
                      {selectedCustomer.phone}
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 p-3 sm:col-span-2">
                    <div className="flex items-center gap-2 text-gray-400">
                      <MapPin size={15} />
                      <span className="text-[11px]">Address</span>
                    </div>
                    <p className="mt-2 text-[12px] font-semibold text-gray-700">
                      {selectedCustomer.address || "Address not available"}
                    </p>
                  </div>

                  {selectedCustomer.company && (
                    <div className="rounded-lg border border-gray-200 p-3 sm:col-span-2">
                      <p className="text-[11px] text-gray-400">
                        Company Name
                      </p>
                      <p className="mt-1 text-[12px] font-semibold text-gray-700">
                        {selectedCustomer.company}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* SUMMARY */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center gap-2 text-gray-400">
                    <ShoppingBag size={15} />
                    <span className="text-[11px]">Total Orders</span>
                  </div>
                  <p className="mt-2 text-[20px] font-bold text-gray-800">
                    {selectedCustomer.totalOrders || 0}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="flex items-center gap-2 text-gray-400">
                    <IndianRupee size={15} />
                    <span className="text-[11px]">Total Spent</span>
                  </div>
                  <p className="mt-2 text-[20px] font-bold text-gray-800">
                    {formatPrice(selectedCustomer.totalSpent)}
                  </p>
                </div>
              </div>

              {/* ORDER HISTORY */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="text-[13px] font-bold text-gray-800">
                    Recent Order History
                  </h3>
                  <span className="text-[10px] text-gray-400">
                    {selectedCustomer.orders?.length || 0} records
                  </span>
                </div>

                <div className="overflow-x-auto rounded-lg border border-gray-200">
                  <table className="w-full min-w-[430px] text-left">
                    <thead className="bg-[#edf0f3]">
                      <tr>
                        {["Order ID", "Date", "Amount", "Status"].map((h) => (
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
                      {(selectedCustomer.orders || []).length > 0 ? (
                        selectedCustomer.orders.map((order) => (
                          <tr
                            key={order.id}
                            className="border-t border-gray-200"
                          >
                            <td className="px-3 py-3 text-[11px] font-semibold text-orange-600">
                              {order.id}
                            </td>
                            <td className="px-3 py-3 text-[11px] text-gray-600">
                              {formatDate(order.date)}
                            </td>
                            <td className="px-3 py-3 text-[11px] font-semibold text-gray-700">
                              {formatPrice(order.amount)}
                            </td>
                            <td className="px-3 py-3 text-[11px] text-gray-600">
                              {order.status}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="4"
                            className="px-3 py-6 text-center text-[12px] text-gray-400"
                          >
                            No order history available.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 px-5 py-4">
              <button
                onClick={closeView}
                className="rounded-md border border-gray-300 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>

              <button
                onClick={() => setConfirmCustomer(selectedCustomer)}
                className={`flex items-center gap-2 rounded-md px-4 py-2 text-[12px] font-semibold text-white ${
                  selectedCustomer.status === "Blocked"
                    ? "bg-teal-600 hover:bg-teal-700"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {selectedCustomer.status === "Blocked" ? (
                  <ShieldCheck size={14} />
                ) : (
                  <ShieldBan size={14} />
                )}
                {selectedCustomer.status === "Blocked"
                  ? "Unblock Customer"
                  : "Block Customer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BLOCK / UNBLOCK CONFIRMATION */}
      {confirmCustomer && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-3">
          <div className="w-full max-w-[390px] rounded-xl bg-white p-5 shadow-2xl">
            <div
              className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full ${
                confirmCustomer.status === "Blocked"
                  ? "bg-teal-50 text-teal-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {confirmCustomer.status === "Blocked" ? (
                <ShieldCheck size={23} />
              ) : (
                <ShieldBan size={23} />
              )}
            </div>

            <h3 className="text-center text-[15px] font-bold text-gray-800">
              {confirmCustomer.status === "Blocked"
                ? "Unblock Customer?"
                : "Block Customer?"}
            </h3>

            <p className="mt-2 text-center text-[12px] leading-5 text-gray-500">
              {confirmCustomer.status === "Blocked"
                ? `Are you sure you want to unblock ${confirmCustomer.name}?`
                : `Are you sure you want to block ${confirmCustomer.name}?`}
            </p>

            <div className="mt-5 flex justify-center gap-2">
              <button
                onClick={() => setConfirmCustomer(null)}
                className="rounded-md border border-gray-300 px-4 py-2 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  const customer = confirmCustomer;
                  toggleCustomerStatus(customer);

                  if (viewOpen && selectedCustomer?.id === customer.id) {
                    setViewOpen(false);
                    setSelectedCustomer(null);
                  }
                }}
                className={`rounded-md px-4 py-2 text-[12px] font-semibold text-white ${
                  confirmCustomer.status === "Blocked"
                    ? "bg-teal-600 hover:bg-teal-700"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                Yes, Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
