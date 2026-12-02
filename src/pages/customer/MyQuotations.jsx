
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  FileText,
  Eye,
  Download,
  RefreshCw,
  X,
  CalendarDays,
  IndianRupee,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  Printer,
  MessageSquare,
  ClipboardList,
} from "lucide-react";

const STORAGE_KEY = "packmate_quotations";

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

const formatCurrency = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getQuotationId = (item) =>
  String(
    item?.quotationId ||
      item?.requestId ||
      item?.id ||
      item?.QuotationId ||
      "N/A"
  );

const getStatus = (status) => {
  const value = String(status || "Pending").toLowerCase();

  if (value === "approved") {
    return "bg-emerald-50 text-emerald-700";
  }

  if (value === "sent") {
    return "bg-blue-50 text-blue-700";
  }

  if (value === "rejected") {
    return "bg-red-50 text-red-700";
  }

  if (value === "expired") {
    return "bg-gray-100 text-gray-600";
  }

  return "bg-amber-50 text-amber-700";
};

const MyQuotations = () => {
  const user = getUser();

  const customerEmail = String(user?.email || "").toLowerCase();

  const customerId = String(
    user?.customerId || user?.id || user?.userId || ""
  );

  const customerName = String(
    user?.name ||
      user?.fullName ||
      user?.firstName ||
      user?.username ||
      user?.employeeName ||
      ""
  ).toLowerCase();

  const [quotations, setQuotations] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [message, setMessage] = useState("");

  const isMyQuotation = (item) => {
    const email = String(
      item?.email || item?.customerEmail || ""
    ).toLowerCase();

    const id = String(
      item?.customerId || item?.CustomerId || ""
    );

    const name = String(
      item?.customer || item?.customerName || item?.name || ""
    ).toLowerCase();

    if (customerEmail && email) {
      return customerEmail === email;
    }

    if (customerId && id) {
      return customerId === id;
    }

    if (customerName && name) {
      return customerName === name;
    }

    return false;
  };

  const loadQuotations = () => {
    const all = readJSON(STORAGE_KEY, []);

    const mine = Array.isArray(all)
      ? all.filter(isMyQuotation).sort(
          (a, b) =>
            new Date(b.date || b.createdAt || 0) -
            new Date(a.date || a.createdAt || 0)
        )
      : [];

    setQuotations(mine);
  };

  useEffect(() => {
    loadQuotations();

    const refresh = () => loadQuotations();

    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("packmate-quotations-updated", refresh);

    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener(
        "packmate-quotations-updated",
        refresh
      );
    };
  }, []);

  const stats = useMemo(() => {
    const getCount = (status) =>
      quotations.filter(
        (item) =>
          String(item.status || "Pending").toLowerCase() ===
          status.toLowerCase()
      ).length;

    return {
      total: quotations.length,
      pending: getCount("Pending"),
      sent: getCount("Sent"),
      approved: getCount("Approved"),
    };
  }, [quotations]);

  const filteredQuotations = useMemo(() => {
    return quotations.filter((item) => {
      const quotationId = getQuotationId(item);

      const products = Array.isArray(item.products)
        ? item.products
            .map((p) => p.name || p.productName || p.title || "")
            .join(" ")
        : String(item.products || "");

      const searchText = [
        quotationId,
        item.customer,
        item.company,
        item.message,
        products,
        item.status,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(
        search.toLowerCase()
      );

      const status = String(item.status || "Pending").toLowerCase();

      const matchesFilter =
        filter === "All" ||
        status === filter.toLowerCase();

      return matchesSearch && matchesFilter;
    });
  }, [quotations, search, filter]);

  const getProducts = (item) => {
    if (Array.isArray(item.products)) {
      return item.products.map((product, index) => ({
        id: product.id || product.productId || index,
        name:
          product.name ||
          product.productName ||
          product.title ||
          "Product",
        quantity: Number(
          product.quantity || product.qty || 1
        ),
        price: Number(
          product.price ||
            product.regularPrice ||
            product.unitPrice ||
            0
        ),
      }));
    }

    if (item.productName || item.product) {
      return [
        {
          id: item.productId || "product",
          name: item.productName || item.product,
          quantity: Number(item.quantity || 1),
          price: Number(item.price || 0),
        },
      ];
    }

    return [];
  };

  const getRegularAmount = (item) =>
    Number(
      item.regularAmount ||
        item.totalAmount ||
        item.originalAmount ||
        item.amount ||
        0
    );

  const getQuotedPrice = (item) =>
    Number(
      item.quotedPrice ||
        item.quotePrice ||
        item.adminQuotedPrice ||
        0
    );

  const getValidity = (item) =>
    item.validityDate ||
    item.validUntil ||
    item.expiryDate ||
    item.validity ||
    "";

  const getRequestDate = (item) =>
    item.date || item.createdAt || item.requestDate;

  const openDetails = (item) => {
    setSelectedQuotation(item);
    setShowDetails(true);
  };

  const closeDetails = () => {
    setShowDetails(false);
    setSelectedQuotation(null);
  };

  const exportCSV = () => {
    const headers = [
      "Quotation ID",
      "Request Date",
      "Products",
      "Regular Amount",
      "Quoted Price",
      "Status",
      "Validity Date",
    ];

    const rows = filteredQuotations.map((item) => [
      getQuotationId(item),
      formatDate(getRequestDate(item)),
      getProducts(item)
        .map((p) => p.name)
        .join("; "),
      getRegularAmount(item),
      getQuotedPrice(item),
      item.status || "Pending",
      formatDate(getValidity(item)),
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-quotations.csv";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const filters = [
    "All",
    "Pending",
    "Sent",
    "Approved",
    "Rejected",
    "Expired",
  ];

  return (
    <div className="min-h-screen bg-[#f7f8fc]">
      <div className="mx-auto max-w-[1250px] ">

        {/* HEADER */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          {/* 
          <div>
            <h1 className="text-[22px] font-bold text-gray-800">
              My Quotations
            </h1>
            <p className="mt-1 text-[13px] text-gray-500">
              View your quotation requests, prices and approval status.
            </p>
          </div>
          */}

          {/* <div className="flex flex-wrap gap-2">
            <button
              onClick={loadQuotations}
              className="flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div> */}
        </div>

        {message && (
          <div className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-[12px] font-semibold text-emerald-700">
            {message}
          </div>
        )}

        {/* SUMMARY */}
        {/*
        <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[
            {
              label: "Total Quotations",
              value: stats.total,
              icon: FileText,
              bg: "bg-orange-50",
              color: "text-orange-600",
            },
            {
              label: "Pending",
              value: stats.pending,
              icon: Clock,
              bg: "bg-amber-50",
              color: "text-amber-600",
            },
            {
              label: "Quotation Sent",
              value: stats.sent,
              icon: Send,
              bg: "bg-blue-50",
              color: "text-blue-600",
            },
            {
              label: "Approved",
              value: stats.approved,
              icon: CheckCircle2,
              bg: "bg-emerald-50",
              color: "text-emerald-600",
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
        </div>
        */}

        {/* QUOTATION LIST */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

          {/* TABLE HEADER */}
          <div className="border-b border-gray-100 px-4 py-4">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">

              <div>
                <h2 className="text-[14px] font-bold text-gray-800">
                  Quotation Requests
                </h2>
                <p className="mt-1 text-[11px] text-gray-400">
                  {filteredQuotations.length} quotations found
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">

                {/* SEARCH */}
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search quotation..."
                    className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[12px] outline-none focus:border-orange-400 sm:w-[220px]"
                  />
                </div>

                {/* STATUS FILTER */}
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-[12px] outline-none focus:border-orange-400"
                >
                  {filters.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                {/* EXPORT CSV - MOVED HERE */}
                <button
                  onClick={exportCSV}
                  disabled={filteredQuotations.length === 0}
                  className="flex h-9 items-center justify-center gap-2 rounded-lg bg-[#f0783c] px-3 text-[12px] font-semibold text-white transition hover:bg-[#e5682d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Download size={14} />
                  Export CSV
                </button>

              </div>
            </div>
          </div>

          {/* EMPTY STATE */}
          {filteredQuotations.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-16 text-center">

              <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
                <ClipboardList
                  size={28}
                  className="text-[#f0783c]"
                />
              </div>

              <h3 className="text-[15px] font-bold text-gray-700">
                No Quotations Found
              </h3>

              <p className="mt-1 max-w-sm text-[12px] text-gray-400">
                Your quotation requests will appear here when you submit
                a request.
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="bg-[#edf0f3] text-[11px] font-bold text-gray-600">

                      <th className="border border-gray-200 px-4 py-3">
                        Quotation ID
                      </th>

                      <th className="border border-gray-200 px-4 py-3">
                        Request Date
                      </th>

                      <th className="border border-gray-200 px-4 py-3">
                        Products
                      </th>

                      <th className="border border-gray-200 px-4 py-3">
                        Regular Amount
                      </th>

                      <th className="border border-gray-200 px-4 py-3">
                        Quoted Price
                      </th>

                      <th className="border border-gray-200 px-4 py-3">
                        Validity
                      </th>

                      <th className="border border-gray-200 px-4 py-3">
                        Status
                      </th>

                      <th className="border border-gray-200 px-4 py-3 text-center">
                        Action
                      </th>

                    </tr>
                  </thead>

                  <tbody>
                    {filteredQuotations.map((item) => {
                      const products = getProducts(item);

                      return (
                        <tr
                          key={getQuotationId(item)}
                          className="text-[12px] text-gray-600 hover:bg-gray-50"
                        >

                          <td className="border border-gray-100 px-4 py-3 font-bold text-[#ea580c]">
                            {getQuotationId(item)}
                          </td>

                          <td className="border border-gray-100 px-4 py-3">
                            {formatDate(getRequestDate(item))}
                          </td>

                          <td className="border border-gray-100 px-4 py-3">
                            <p className="font-semibold text-gray-700">
                              {products.length > 0
                                ? products[0].name
                                : "Quotation Request"}
                            </p>

                            {products.length > 1 && (
                              <p className="mt-1 text-[10px] text-gray-400">
                                +{products.length - 1} more products
                              </p>
                            )}
                          </td>

                          <td className="border border-gray-100 px-4 py-3 font-medium">
                            {formatCurrency(getRegularAmount(item))}
                          </td>

                          <td className="border border-gray-100 px-4 py-3 font-bold text-gray-800">
                            {getQuotedPrice(item) > 0
                              ? formatCurrency(getQuotedPrice(item))
                              : "-"}
                          </td>

                          <td className="border border-gray-100 px-4 py-3 text-[11px]">
                            {formatDate(getValidity(item))}
                          </td>

                          <td className="border border-gray-100 px-4 py-3">
                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatus(
                                item.status
                              )}`}
                            >
                              {item.status || "Pending"}
                            </span>
                          </td>

                          <td className="border border-gray-100 px-4 py-3 text-center">
                            <button
                              onClick={() => openDetails(item)}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                              title="View Details"
                            >
                              <Eye size={15} />
                            </button>
                          </td>

                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* MOBILE VIEW */}
              <div className="divide-y divide-gray-100 md:hidden">
                {filteredQuotations.map((item) => (
                  <div
                    key={getQuotationId(item)}
                    className="p-4"
                  >

                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-bold text-[#ea580c]">
                          {getQuotationId(item)}
                        </p>

                        <h3 className="mt-1 text-[13px] font-bold text-gray-800">
                          {item.subject || "Quotation Request"}
                        </h3>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatus(
                          item.status
                        )}`}
                      >
                        {item.status || "Pending"}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-3">

                      <div>
                        <p className="text-[10px] text-gray-400">
                          Request Date
                        </p>

                        <p className="mt-1 text-[11px] font-semibold text-gray-700">
                          {formatDate(getRequestDate(item))}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] text-gray-400">
                          Quoted Price
                        </p>

                        <p className="mt-1 text-[12px] font-bold text-gray-800">
                          {getQuotedPrice(item) > 0
                            ? formatCurrency(getQuotedPrice(item))
                            : "Awaiting Quote"}
                        </p>
                      </div>

                    </div>

                    <button
                      onClick={() => openDetails(item)}
                      className="mt-3 flex items-center gap-1 text-[11px] font-bold text-[#ea580c]"
                    >
                      View Details
                      <Eye size={13} />
                    </button>

                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* DETAILS MODAL */}
      {showDetails && selectedQuotation && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 sm:p-5">

          <div className="max-h-[92vh] w-full max-w-[650px] overflow-y-auto rounded-xl bg-white shadow-2xl">

            {/* MODAL HEADER */}
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">

              <div>
                <p className="text-[10px] font-bold text-[#ea580c]">
                  {getQuotationId(selectedQuotation)}
                </p>

                <h2 className="mt-1 text-[16px] font-bold text-gray-800">
                  Quotation Details
                </h2>
              </div>

              <button
                onClick={closeDetails}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
              >
                <X size={17} />
              </button>

            </div>

            <div className="space-y-5 p-5">

              {/* STATUS */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-gray-50 p-4">

                <div>
                  <p className="text-[10px] text-gray-400">
                    Current Status
                  </p>

                  <span
                    className={`mt-2 inline-block rounded-full px-3 py-1.5 text-[11px] font-bold ${getStatus(
                      selectedQuotation.status
                    )}`}
                  >
                    {selectedQuotation.status || "Pending"}
                  </span>
                </div>

                <div className="text-right">
                  <p className="text-[10px] text-gray-400">
                    Request Date
                  </p>

                  <p className="mt-1 text-[12px] font-semibold text-gray-700">
                    {formatDate(getRequestDate(selectedQuotation))}
                  </p>
                </div>

              </div>

              {/* CUSTOMER INFORMATION */}
              <div>
                <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 gap-3 rounded-lg border border-gray-100 p-4 sm:grid-cols-2">

                  <div>
                    <p className="text-[10px] text-gray-400">
                      Customer Name
                    </p>

                    <p className="mt-1 text-[12px] font-semibold text-gray-700">
                      {selectedQuotation.customer ||
                        selectedQuotation.customerName ||
                        customerName ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-400">
                      Email
                    </p>

                    <p className="mt-1 break-all text-[12px] font-semibold text-gray-700">
                      {selectedQuotation.email ||
                        selectedQuotation.customerEmail ||
                        customerEmail ||
                        "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-400">
                      Company
                    </p>

                    <p className="mt-1 text-[12px] font-semibold text-gray-700">
                      {selectedQuotation.company || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-gray-400">
                      Phone
                    </p>

                    <p className="mt-1 text-[12px] font-semibold text-gray-700">
                      {selectedQuotation.phone || "-"}
                    </p>
                  </div>

                </div>
              </div>

              {/* PRODUCTS */}
              <div>
                <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                  Requested Products
                </h3>

                <div className="overflow-hidden rounded-lg border border-gray-100">
                  <table className="w-full text-left">

                    <thead className="bg-[#edf0f3] text-[10px] font-bold text-gray-600">
                      <tr>
                        <th className="px-3 py-2.5">
                          Product
                        </th>

                        <th className="px-3 py-2.5 text-center">
                          Quantity
                        </th>

                        <th className="px-3 py-2.5 text-right">
                          Price
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {getProducts(selectedQuotation).length > 0 ? (
                        getProducts(selectedQuotation).map((product) => (
                          <tr
                            key={product.id}
                            className="border-t border-gray-100 text-[11px] text-gray-600"
                          >
                            <td className="px-3 py-3 font-semibold text-gray-700">
                              {product.name}
                            </td>

                            <td className="px-3 py-3 text-center">
                              {product.quantity}
                            </td>

                            <td className="px-3 py-3 text-right">
                              {product.price > 0
                                ? formatCurrency(product.price)
                                : "-"}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan="3"
                            className="px-3 py-5 text-center text-[11px] text-gray-400"
                          >
                            Product details are not available.
                          </td>
                        </tr>
                      )}
                    </tbody>

                  </table>
                </div>
              </div>

              {/* PRICE SUMMARY */}
              <div>
                <h3 className="mb-3 text-[12px] font-bold text-gray-800">
                  Quotation Price Summary
                </h3>

                <div className="space-y-3 rounded-lg border border-gray-100 p-4">

                  <div className="flex justify-between text-[12px] text-gray-500">
                    <span>Regular Amount</span>

                    <span className="font-semibold text-gray-700">
                      {formatCurrency(
                        getRegularAmount(selectedQuotation)
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-[12px] text-gray-500">
                    <span>Admin Quoted Price</span>

                    <span className="font-semibold text-gray-700">
                      {getQuotedPrice(selectedQuotation) > 0
                        ? formatCurrency(
                            getQuotedPrice(selectedQuotation)
                          )
                        : "Not Available"}
                    </span>
                  </div>

                  {getQuotedPrice(selectedQuotation) > 0 &&
                    getRegularAmount(selectedQuotation) > 0 && (
                      <div className="flex justify-between border-t border-gray-100 pt-3 text-[12px]">

                        <span className="font-semibold text-emerald-700">
                          Price Difference
                        </span>

                        <span className="font-bold text-emerald-700">
                          {formatCurrency(
                            getRegularAmount(selectedQuotation) -
                              getQuotedPrice(selectedQuotation)
                          )}
                        </span>

                      </div>
                    )}

                </div>
              </div>

              {/* ADMIN NOTE */}
              <div>
                <h3 className="mb-2 text-[12px] font-bold text-gray-800">
                  Admin Message
                </h3>

                <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">

                  <div className="flex items-center gap-2 text-gray-500">
                    <MessageSquare size={14} />

                    <span className="text-[10px] font-bold">
                      Quotation Notes
                    </span>
                  </div>

                  <p className="mt-2 whitespace-pre-wrap text-[12px] leading-5 text-gray-600">
                    {selectedQuotation.adminNote ||
                      selectedQuotation.message ||
                      "No additional message from the admin."}
                  </p>

                </div>
              </div>

              {/* VALIDITY */}
              <div className="flex items-center justify-between rounded-lg border border-orange-100 bg-orange-50 p-4">

                <div className="flex items-center gap-2">
                  <CalendarDays
                    size={17}
                    className="text-[#ea580c]"
                  />

                  <div>
                    <p className="text-[10px] text-gray-500">
                      Quotation Valid Until
                    </p>

                    <p className="mt-1 text-[12px] font-bold text-gray-800">
                      {formatDate(getValidity(selectedQuotation))}
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-semibold text-[#ea580c]">
                  {getValidity(selectedQuotation)
                    ? "Validity Date"
                    : "Not Specified"}
                </span>

              </div>

              {/* ACTIONS */}
              <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">

                <button
                  onClick={() => window.print()}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                >
                  <Printer size={14} />
                  Print
                </button>

                <button
                  onClick={closeDetails}
                  className="rounded-lg bg-[#f0783c] px-5 py-2.5 text-[11px] font-bold text-white hover:bg-[#e5682d]"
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
};

export default MyQuotations;
