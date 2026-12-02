
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Eye,
  Trash2,
  Download,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  Star,
  MessageSquare,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
  UserRound,
  CalendarDays,
  ThumbsUp,
  AlertCircle,
} from "lucide-react";

const STORAGE_KEY = "packmate_reviews";
const ITEMS_PER_PAGE = 8;

const initialReviews = [
  {
    id: "REV-1001",
    customer: "Rahul Sharma",
    email: "rahul@gmail.com",
    product: "Premium Corrugated Box",
    productId: "PRD-001",
    rating: 5,
    title: "Excellent quality!",
    comment:
      "The packaging quality is really good. Strong material and perfect finishing. Delivery was also on time.",
    date: "2026-11-20",
    status: "Approved",
    helpful: 12,
    adminReply: "Thank you for your valuable feedback!",
  },
  {
    id: "REV-1002",
    customer: "Priya Verma",
    email: "priya@gmail.com",
    product: "Kraft Paper Bag",
    productId: "PRD-002",
    rating: 4,
    title: "Good product",
    comment:
      "Good quality paper bags. Printing is clear and the material feels premium.",
    date: "2026-11-21",
    status: "Pending",
    helpful: 5,
    adminReply: "",
  },
  {
    id: "REV-1003",
    customer: "Amit Kumar",
    email: "amit@gmail.com",
    product: "Custom Printed Box",
    productId: "PRD-003",
    rating: 2,
    title: "Not satisfied",
    comment:
      "The print quality was not as expected. Some colors were different from the design.",
    date: "2026-11-19",
    status: "Pending",
    helpful: 2,
    adminReply: "",
  },
  {
    id: "REV-1004",
    customer: "Sneha Gupta",
    email: "sneha@gmail.com",
    product: "Paper Food Container",
    productId: "PRD-004",
    rating: 5,
    title: "Highly recommended",
    comment:
      "Perfect for my business. The containers are sturdy and the size is exactly as described.",
    date: "2026-11-18",
    status: "Approved",
    helpful: 18,
    adminReply: "",
  },
  {
    id: "REV-1005",
    customer: "Vikas Singh",
    email: "vikas@gmail.com",
    product: "Bubble Wrap Roll",
    productId: "PRD-005",
    rating: 1,
    title: "Poor experience",
    comment:
      "The product received was damaged. Please improve the packaging during shipping.",
    date: "2026-11-17",
    status: "Rejected",
    helpful: 1,
    adminReply: "",
  },
  {
    id: "REV-1006",
    customer: "Neha Patel",
    email: "neha@gmail.com",
    product: "Shipping Carton Box",
    productId: "PRD-006",
    rating: 4,
    title: "Worth the price",
    comment:
      "Good product for regular shipping requirements. Will order again.",
    date: "2026-11-16",
    status: "Pending",
    helpful: 7,
    adminReply: "",
  },
  {
    id: "REV-1007",
    customer: "Karan Mehta",
    email: "karan@gmail.com",
    product: "Stretch Film Roll",
    productId: "PRD-007",
    rating: 3,
    title: "Average quality",
    comment:
      "The quality is okay, but I expected a little more thickness.",
    date: "2026-11-15",
    status: "Approved",
    helpful: 3,
    adminReply: "",
  },
  {
    id: "REV-1008",
    customer: "Anjali Sharma",
    email: "anjali@gmail.com",
    product: "Corrugated Mailer Box",
    productId: "PRD-008",
    rating: 5,
    title: "Amazing packaging",
    comment:
      "Beautiful packaging and excellent strength. Very happy with the purchase.",
    date: "2026-11-14",
    status: "Pending",
    helpful: 9,
    adminReply: "",
  },
  {
    id: "REV-1009",
    customer: "Mohit Jain",
    email: "mohit@gmail.com",
    product: "Paper Carry Bag",
    productId: "PRD-009",
    rating: 2,
    title: "Needs improvement",
    comment:
      "The handles need to be stronger. They came loose after carrying some items.",
    date: "2026-11-13",
    status: "Rejected",
    helpful: 0,
    adminReply: "",
  },
];

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    Approved: "bg-cyan-50 text-cyan-700 border-cyan-200",
    Rejected: "bg-red-50 text-red-600 border-red-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
};

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Stars = ({ rating = 0, size = 15 }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((star) => (
      <Star
        key={star}
        size={size}
        className={
          star <= Number(rating)
            ? "fill-amber-400 text-amber-400"
            : "fill-gray-100 text-gray-300"
        }
      />
    ))}
  </div>
);

export default function AdminReviews() {
  const [reviews, setReviews] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : initialReviews;
    } catch {
      return initialReviews;
    }
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [selectedReview, setSelectedReview] = useState(null);
  const [deleteReview, setDeleteReview] = useState(null);
  const [adminReply, setAdminReply] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch (error) {
      console.error("Unable to save reviews:", error);
    }
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const today = new Date();
    const startOfToday = new Date(today);
    startOfToday.setHours(0, 0, 0, 0);

    return reviews
      .filter((review) => {
        const searchText = search.toLowerCase();

        const matchesSearch =
          review.id?.toLowerCase().includes(searchText) ||
          review.customer?.toLowerCase().includes(searchText) ||
          review.email?.toLowerCase().includes(searchText) ||
          review.product?.toLowerCase().includes(searchText) ||
          review.title?.toLowerCase().includes(searchText) ||
          review.comment?.toLowerCase().includes(searchText);

        const matchesStatus =
          statusFilter === "All" || review.status === statusFilter;

        const matchesRating =
          ratingFilter === "All" ||
          Number(review.rating) === Number(ratingFilter);

        let matchesDate = true;
        const reviewDate = new Date(`${review.date}T00:00:00`);

        if (dateFilter === "Today") {
          matchesDate = reviewDate.getTime() === startOfToday.getTime();
        } else if (dateFilter === "Last 7 Days") {
          const start = new Date(startOfToday);
          start.setDate(start.getDate() - 6);
          matchesDate = reviewDate >= start && reviewDate <= startOfToday;
        } else if (dateFilter === "Last 30 Days") {
          const start = new Date(startOfToday);
          start.setDate(start.getDate() - 29);
          matchesDate = reviewDate >= start && reviewDate <= startOfToday;
        }

        return (
          matchesSearch &&
          matchesStatus &&
          matchesRating &&
          matchesDate
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [reviews, search, statusFilter, ratingFilter, dateFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / ITEMS_PER_PAGE)
  );

  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, ratingFilter, dateFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const updateStatus = (id, status) => {
    setReviews((previous) =>
      previous.map((review) =>
        review.id === id ? { ...review, status } : review
      )
    );

    setSelectedReview((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    );
  };

  const saveReply = () => {
    if (!selectedReview) return;

    const reply = adminReply.trim();

    setReviews((previous) =>
      previous.map((review) =>
        review.id === selectedReview.id
          ? { ...review, adminReply: reply }
          : review
      )
    );

    setSelectedReview((previous) => ({
      ...previous,
      adminReply: reply,
    }));

    alert("Admin reply saved successfully.");
  };

  const confirmDelete = () => {
    if (!deleteReview) return;

    setReviews((previous) =>
      previous.filter((review) => review.id !== deleteReview.id)
    );

    if (selectedReview?.id === deleteReview.id) {
      setSelectedReview(null);
    }

    setDeleteReview(null);
  };

  const exportCSV = () => {
    const headers = [
      "Review ID",
      "Customer",
      "Email",
      "Product",
      "Rating",
      "Title",
      "Comment",
      "Date",
      "Status",
      "Admin Reply",
    ];

    const rows = filteredReviews.map((review) => [
      review.id,
      review.customer,
      review.email,
      review.product,
      review.rating,
      review.title,
      review.comment,
      review.date,
      review.status,
      review.adminReply || "",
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
    link.download = "packmate-reviews.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setRatingFilter("All");
    setDateFilter("All");
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      <div className="mx-auto max-w-[1600px]">
        {/* Page Header */}
        {/* <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-[22px] font-bold text-gray-800">
              Reviews Management
            </h1>
            <p className="mt-1 text-[12px] text-gray-500">
              Manage customer feedback, product ratings and reviews.
            </p>
          </div>
        </div> */}

        {/* Customer Reviews List */}
        <div className="overflow-hidden rounded-xl border border-[#e2e6ed] bg-white shadow-sm">
          {/* List Header */}
          <div className="flex flex-col justify-between gap-3 border-b border-gray-200 px-4 py-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-[14px] font-bold text-gray-800">
                Customer Reviews
              </h2>
              <p className="mt-0.5 text-[11px] text-gray-500">
                Review and manage customer feedback.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-gray-500">
                {filteredReviews.length} records found
              </span>

              <button
                onClick={exportCSV}
                className="flex h-8 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-[11px] font-semibold text-gray-700 hover:bg-gray-50"
              >
                <Download size={14} />
                Export Reviews
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="border-b border-gray-200 bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[12px] font-bold text-gray-700">
                <Filter size={15} />
                Search & Filters
              </div>

              <button
                onClick={resetFilters}
                className="text-[11px] font-semibold text-orange-600 hover:text-orange-700"
              >
                Reset Filters
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <div className="relative xl:col-span-2">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search customer, product, review ID..."
                  className="h-9 w-full rounded-lg border border-gray-200 pl-9 pr-3 text-[12px] outline-none focus:border-orange-400"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-[12px] outline-none focus:border-orange-400"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-[12px] outline-none focus:border-orange-400"
              >
                <option value="All">All Ratings</option>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} Star{rating > 1 ? "s" : ""}
                  </option>
                ))}
              </select>

              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="h-9 rounded-lg border border-gray-200 px-3 text-[12px] outline-none focus:border-orange-400"
              >
                <option value="All">All Dates</option>
                <option value="Today">Today</option>
                <option value="Last 7 Days">Last 7 Days</option>
                <option value="Last 30 Days">Last 30 Days</option>
              </select>
            </div>
          </div>

          {/* Reviews Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-collapse text-left">
              <thead>
                <tr className="bg-[#edf0f3] text-[11px] font-bold text-gray-600">
                  <th className="border border-gray-200 px-3 py-3">
                    REVIEW
                  </th>
                  <th className="border border-gray-200 px-3 py-3">
                    CUSTOMER
                  </th>
                  <th className="border border-gray-200 px-3 py-3">
                    PRODUCT
                  </th>
                  <th className="border border-gray-200 px-3 py-3">
                    RATING
                  </th>
                  <th className="border border-gray-200 px-3 py-3">
                    DATE
                  </th>
                  <th className="border border-gray-200 px-3 py-3">
                    STATUS
                  </th>
                  <th className="border border-gray-200 px-3 py-3 text-center">
                    ACTIONS
                  </th>
                </tr>
              </thead>

              <tbody>
                {paginatedReviews.length > 0 ? (
                  paginatedReviews.map((review) => (
                    <tr
                      key={review.id}
                      className="text-[12px] transition hover:bg-[#f7f9fc]"
                    >
                      <td className="border border-gray-200 px-3 py-3">
                        <p className="font-semibold text-gray-800">
                          {review.title || "Product Review"}
                        </p>
                        <p className="mt-1 max-w-[230px] truncate text-[11px] text-gray-500">
                          {review.comment}
                        </p>
                        <p className="mt-1 text-[10px] text-orange-600">
                          {review.id}
                        </p>
                      </td>

                      <td className="border border-gray-200 px-3 py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-[11px] font-bold text-orange-600">
                            {review.customer
                              ?.split(" ")
                              .map((part) => part[0])
                              .slice(0, 2)
                              .join("")}
                          </div>

                          <div>
                            <p className="font-semibold text-gray-800">
                              {review.customer}
                            </p>
                            <p className="text-[10px] text-gray-500">
                              {review.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="border border-gray-200 px-3 py-3">
                        <p className="font-medium text-gray-700">
                          {review.product}
                        </p>
                        <p className="mt-1 text-[10px] text-gray-400">
                          {review.productId || "—"}
                        </p>
                      </td>

                      <td className="border border-gray-200 px-3 py-3">
                        <div className="flex items-center gap-1.5">
                          <Stars rating={review.rating} size={13} />
                          <span className="text-[11px] font-semibold text-gray-700">
                            {review.rating}.0
                          </span>
                        </div>
                      </td>

                      <td className="border border-gray-200 px-3 py-3 text-gray-600">
                        {formatDate(review.date)}
                      </td>

                      <td className="border border-gray-200 px-3 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                            review.status
                          )}`}
                        >
                          {review.status}
                        </span>
                      </td>

                      <td className="border border-gray-200 px-3 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            title="View Review"
                            onClick={() => {
                              setSelectedReview(review);
                              setAdminReply(review.adminReply || "");
                            }}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                          >
                            <Eye size={15} />
                          </button>

                          {review.status !== "Approved" && (
                            <button
                              title="Approve Review"
                              onClick={() =>
                                updateStatus(review.id, "Approved")
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-50 text-green-600 hover:bg-green-100"
                            >
                              <CheckCircle2 size={15} />
                            </button>
                          )}

                          {review.status !== "Rejected" && (
                            <button
                              title="Reject Review"
                              onClick={() =>
                                updateStatus(review.id, "Rejected")
                              }
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                            >
                              <XCircle size={15} />
                            </button>
                          )}

                          <button
                            title="Delete Review"
                            onClick={() => setDeleteReview(review)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-4 py-14 text-center">
                      <MessageSquare
                        size={34}
                        className="mx-auto mb-2 text-gray-300"
                      />
                      <p className="text-[13px] font-semibold text-gray-600">
                        No Reviews Found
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

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row">
            <p className="text-[11px] text-gray-500">
              Showing{" "}
              {filteredReviews.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              {" - "}
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredReviews.length
              )}{" "}
              of {filteredReviews.length} entries
            </p>

            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((p) => Math.max(1, p - 1))
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              )
                .slice(
                  Math.max(0, currentPage - 2),
                  Math.max(0, currentPage - 2) + 5
                )
                .map((page) => (
                  <button
                    key={page}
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
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) =>
                    Math.min(totalPages, p + 1)
                  )
                }
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Review Details Modal */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-5 py-4">
              <div>
                <h2 className="text-[16px] font-bold text-gray-800">
                  Review Details
                </h2>
                <p className="mt-0.5 text-[11px] text-orange-600">
                  {selectedReview.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedReview(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Review Title and Rating */}
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h3 className="text-[16px] font-bold text-gray-800">
                    {selectedReview.title || "Product Review"}
                  </h3>

                  <div className="mt-2 flex items-center gap-2">
                    <Stars rating={selectedReview.rating} size={17} />
                    <span className="text-[12px] font-semibold text-gray-700">
                      {selectedReview.rating} out of 5
                    </span>
                  </div>
                </div>

                <span
                  className={`w-fit rounded-full border px-3 py-1.5 text-[11px] font-semibold ${getStatusStyle(
                    selectedReview.status
                  )}`}
                >
                  {selectedReview.status}
                </span>
              </div>

              {/* Customer and Product Details */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <UserRound size={15} />
                    <span className="text-[11px]">Customer</span>
                  </div>

                  <p className="text-[13px] font-semibold text-gray-800">
                    {selectedReview.customer}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {selectedReview.email}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <Package size={15} />
                    <span className="text-[11px]">Product</span>
                  </div>

                  <p className="text-[13px] font-semibold text-gray-800">
                    {selectedReview.product}
                  </p>
                  <p className="mt-1 text-[11px] text-gray-500">
                    {selectedReview.productId || "—"}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <CalendarDays size={15} />
                    <span className="text-[11px]">Review Date</span>
                  </div>

                  <p className="text-[13px] font-semibold text-gray-800">
                    {formatDate(selectedReview.date)}
                  </p>
                </div>

                <div className="rounded-lg border border-gray-200 p-3">
                  <div className="mb-2 flex items-center gap-2 text-gray-500">
                    <ThumbsUp size={15} />
                    <span className="text-[11px]">Helpful Votes</span>
                  </div>

                  <p className="text-[13px] font-semibold text-gray-800">
                    {selectedReview.helpful || 0}
                  </p>
                </div>
              </div>

              {/* Customer Feedback */}
              <div className="rounded-lg border border-gray-200 p-4">
                <h3 className="mb-2 text-[13px] font-bold text-gray-800">
                  Customer Feedback
                </h3>

                <p className="whitespace-pre-wrap text-[12px] leading-6 text-gray-600">
                  {selectedReview.comment}
                </p>
              </div>

              {/* Admin Reply */}
              <div>
                <label className="mb-2 block text-[12px] font-semibold text-gray-700">
                  Admin Reply
                </label>

                <textarea
                  rows={3}
                  value={adminReply}
                  onChange={(e) => setAdminReply(e.target.value)}
                  placeholder="Write a reply to this customer..."
                  className="w-full rounded-lg border border-gray-200 p-3 text-[12px] outline-none focus:border-orange-400"
                />

                <div className="mt-2 flex justify-end">
                  <button
                    onClick={saveReply}
                    className="rounded-lg bg-[#F0783C] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
                  >
                    Save Reply
                  </button>
                </div>
              </div>

              {/* Review Actions */}
              <div className="border-t border-gray-100 pt-4">
                <p className="mb-3 text-[12px] font-semibold text-gray-700">
                  Review Actions
                </p>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      updateStatus(selectedReview.id, "Approved")
                    }
                    className="flex items-center gap-2 rounded-lg bg-green-50 px-4 py-2 text-[11px] font-semibold text-green-700 hover:bg-green-100"
                  >
                    <CheckCircle2 size={14} />
                    Approve
                  </button>

                  <button
                    onClick={() =>
                      updateStatus(selectedReview.id, "Rejected")
                    }
                    className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-[11px] font-semibold text-red-600 hover:bg-red-100"
                  >
                    <XCircle size={14} />
                    Reject
                  </button>

                  <button
                    onClick={() => setDeleteReview(selectedReview)}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteReview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle size={24} />
            </div>

            <h3 className="text-center text-[16px] font-bold text-gray-800">
              Delete Review?
            </h3>

            <p className="mt-2 text-center text-[12px] leading-5 text-gray-500">
              Are you sure you want to delete this review? This action
              cannot be undone.
            </p>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setDeleteReview(null)}
                className="h-9 flex-1 rounded-lg border border-gray-200 text-[12px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="h-9 flex-1 rounded-lg bg-red-500 text-[12px] font-semibold text-white hover:bg-red-600"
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
