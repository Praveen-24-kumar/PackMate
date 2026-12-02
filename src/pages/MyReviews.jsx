
import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Star,
  Eye,
  Trash2,
  MessageSquare,
  Clock,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  Package,
  X,
  AlertCircle,
  RotateCcw,
  CalendarDays,
  ClipboardList,
} from "lucide-react";

const STORAGE_KEY = "packmate_reviews";
const ITEMS_PER_PAGE = 8;

const getReviews = () => {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

const getUser = () => {
  try {
    return (
      JSON.parse(localStorage.getItem("packmate_user") || "null") ||
      JSON.parse(localStorage.getItem("user") || "null") ||
      {}
    );
  } catch {
    return {};
  }
};

const formatDate = (date) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (status) => {
  const styles = {
    Pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    Approved: "bg-cyan-50 text-cyan-700 border-cyan-200",
    Rejected: "bg-red-50 text-red-600 border-red-200",
  };

  return styles[status] || "bg-gray-100 text-gray-600 border-gray-200";
};

const Stars = ({ rating = 0, size = 14 }) => (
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

export default function MyReviews() {
  const user = useMemo(() => getUser(), []);

  const customerEmail = (
    user.email || user.Email || ""
  ).trim().toLowerCase();

  const customerName =
    user.name ||
    user.fullName ||
    user.firstName ||
    user.username ||
    user.employeeName ||
    "Customer";

  const [reviews, setReviews] = useState(getReviews);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState(null);
  const [deleteReview, setDeleteReview] = useState(null);

  useEffect(() => {
    const syncReviews = () => setReviews(getReviews());

    window.addEventListener("storage", syncReviews);

    const handleReviewUpdate = () => syncReviews();
    window.addEventListener("packmate-reviews-updated", handleReviewUpdate);

    return () => {
      window.removeEventListener("storage", syncReviews);
      window.removeEventListener(
        "packmate-reviews-updated",
        handleReviewUpdate
      );
    };
  }, []);

  const myReviews = useMemo(() => {
    return reviews.filter((review) => {
      if (customerEmail) {
        return (
          review.email?.trim().toLowerCase() === customerEmail
        );
      }

      return (
        review.customer?.trim().toLowerCase() ===
        customerName.toLowerCase()
      );
    });
  }, [reviews, customerEmail, customerName]);

  const stats = useMemo(() => ({
    total: myReviews.length,
    pending: myReviews.filter((r) => r.status === "Pending").length,
    approved: myReviews.filter((r) => r.status === "Approved").length,
    rejected: myReviews.filter((r) => r.status === "Rejected").length,
  }), [myReviews]);

  const filteredReviews = useMemo(() => {
    const query = search.trim().toLowerCase();

    return myReviews
      .filter((review) => {
        const matchesSearch =
          !query ||
          review.product?.toLowerCase().includes(query) ||
          review.title?.toLowerCase().includes(query) ||
          review.id?.toLowerCase().includes(query);

        const matchesStatus =
          statusFilter === "All" || review.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [myReviews, search, statusFilter]);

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
  }, [search, statusFilter]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const confirmDelete = () => {
    if (!deleteReview || deleteReview.status !== "Pending") return;

    const updated = reviews.filter(
      (review) => review.id !== deleteReview.id
    );

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setReviews(updated);

      if (selectedReview?.id === deleteReview.id) {
        setSelectedReview(null);
      }

      setDeleteReview(null);
      window.dispatchEvent(new Event("packmate-reviews-updated"));
    } catch (error) {
      console.error("Unable to delete review:", error);
      alert("Unable to delete review. Please try again.");
    }
  };

  const statCards = [
    {
      label: "Total Reviews",
      value: stats.total,
      icon: MessageSquare,
      color: "bg-orange-50 text-orange-600",
    },
    {
      label: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "bg-yellow-50 text-yellow-600",
    },
    {
      label: "Approved",
      value: stats.approved,
      icon: CheckCircle2,
      color: "bg-cyan-50 text-cyan-600",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-4 text-gray-800 sm:px-5 lg:px-7">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-4">
          <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wider text-orange-600">
            PACKMATE
            <ChevronRight size={12} />
            <span className="text-gray-400">MY ACCOUNT</span>
          </div>

          <h1 className="text-[20px] font-bold text-gray-800">
            My Reviews
          </h1>

          <p className="mt-1 text-[11px] text-gray-500">
            View and manage your product reviews.
          </p>
        </div>

        {/* Statistics */}
        <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="border border-gray-200 bg-white p-3 sm:p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] text-gray-500">
                      {item.label}
                    </p>

                    <h3 className="mt-1 text-[22px] font-bold text-gray-800">
                      {item.value}
                    </h3>
                  </div>

                  <div className={`flex h-10 w-10 items-center justify-center ${item.color}`}>
                    <Icon size={19} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Review Container */}
        <div className="border border-gray-200 bg-white">

          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-4 py-3">
            <div>
              <h2 className="text-[14px] font-bold text-gray-800">
                Your Product Reviews
              </h2>

              <p className="mt-0.5 text-[10px] text-gray-500">
                {filteredReviews.length} reviews found
              </p>
            </div>

            <span className="bg-orange-50 px-3 py-1 text-[10px] font-semibold text-orange-600">
              {stats.total} Total
            </span>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 gap-2 border-b border-gray-200 p-3 sm:grid-cols-2">
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or review..."
                className="h-9 w-full border border-gray-200 pl-9 pr-3 text-[11px] outline-none focus:border-orange-400"
              />
            </div>

            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-9 w-full appearance-none border border-gray-200 bg-white px-3 pr-8 text-[11px] outline-none focus:border-orange-400"
              >
                <option value="All">All Status</option>
                <option value="Pending">Pending</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Review List */}
          <div className="divide-y divide-gray-100">
            {paginatedReviews.length > 0 ? (
              paginatedReviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 transition hover:bg-[#fafbfc] sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">

                    {/* Review Information */}
                    <div className="flex min-w-0 gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-orange-50 text-orange-600">
                        <Package size={21} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-[13px] font-bold text-gray-800">
                          {review.product || "Product Review"}
                        </h3>

                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                          <Stars rating={review.rating} size={12} />

                          <span className="text-[10px] font-semibold text-gray-600">
                            {review.rating}/5
                          </span>

                          <span className="text-gray-300">|</span>

                          <span className="flex items-center gap-1 text-[10px] text-gray-500">
                            <CalendarDays size={11} />
                            {formatDate(review.date)}
                          </span>
                        </div>

                        <p className="mt-2 text-[12px] font-semibold text-gray-700">
                          {review.title || "No review title"}
                        </p>

                        <p className="mt-1 line-clamp-2 max-w-2xl text-[11px] leading-5 text-gray-500">
                          {review.comment || "No comment provided."}
                        </p>

                        <p className="mt-2 text-[10px] text-gray-400">
                          Review ID: {review.id}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                      <span
                        className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(review.status)}`}
                      >
                        {review.status || "Pending"}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setSelectedReview(review)}
                          title="View Review"
                          className="flex h-8 w-8 items-center justify-center bg-cyan-50 text-cyan-600 hover:bg-cyan-100"
                        >
                          <Eye size={15} />
                        </button>

                        {review.status === "Pending" && (
                          <button
                            onClick={() => setDeleteReview(review)}
                            title="Delete Review"
                            className="flex h-8 w-8 items-center justify-center bg-red-50 text-red-600 hover:bg-red-100"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Admin Reply */}
                  {review.adminReply && (
                    <div className="mt-4 border border-cyan-100 bg-cyan-50/60 p-3">
                      <p className="text-[11px] font-bold text-cyan-800">
                        Reply from PackMate
                      </p>

                      <p className="mt-1 text-[11px] leading-5 text-gray-600">
                        {review.adminReply}
                      </p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="px-4 py-16 text-center">
                <MessageSquare
                  size={38}
                  className="mx-auto mb-3 text-gray-300"
                />

                <h3 className="text-[14px] font-bold text-gray-700">
                  No Reviews Found
                </h3>

                <p className="mt-1 text-[11px] text-gray-400">
                  No reviews match your current filters.
                </p>

                {(search || statusFilter !== "All") && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setStatusFilter("All");
                    }}
                    className="mt-3 inline-flex items-center gap-2 text-[11px] font-semibold text-orange-600 hover:underline"
                  >
                    <RotateCcw size={13} />
                    Reset Filters
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row">
            <p className="text-[10px] text-gray-500">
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
                className="flex h-8 w-8 items-center justify-center border border-gray-200 text-gray-600 disabled:opacity-40"
              >
                <ChevronLeft size={15} />
              </button>

              {Array.from(
                { length: totalPages },
                (_, i) => i + 1
              )
                .slice(
                  Math.max(0, currentPage - 3),
                  Math.max(0, currentPage - 3) + 5
                )
                .map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`h-8 min-w-8 px-2 text-[11px] font-semibold ${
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
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-8 w-8 items-center justify-center border border-gray-200 text-gray-600 disabled:opacity-40"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Review Details Modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div>
                <h2 className="text-[15px] font-bold text-gray-800">
                  Review Details
                </h2>

                <p className="mt-1 text-[10px] text-gray-400">
                  {selectedReview.id}
                </p>
              </div>

              <button
                onClick={() => setSelectedReview(null)}
                className="p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <span
                  className={`rounded-full border px-3 py-1 text-[10px] font-semibold ${getStatusStyle(selectedReview.status)}`}
                >
                  {selectedReview.status}
                </span>

                <h3 className="mt-4 text-[16px] font-bold text-gray-800">
                  {selectedReview.product}
                </h3>

                <div className="mt-2 flex items-center gap-2">
                  <Stars rating={selectedReview.rating} size={17} />

                  <span className="text-[12px] text-gray-600">
                    {selectedReview.rating}/5
                  </span>
                </div>
              </div>

              <div className="border border-gray-200 p-3">
                <p className="text-[11px] font-semibold text-gray-500">
                  Review Title
                </p>

                <p className="mt-1 text-[13px] font-semibold text-gray-800">
                  {selectedReview.title}
                </p>

                <p className="mt-4 text-[11px] font-semibold text-gray-500">
                  Your Feedback
                </p>

                <p className="mt-1 whitespace-pre-wrap text-[12px] leading-6 text-gray-600">
                  {selectedReview.comment}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 p-3">
                  <p className="text-[10px] text-gray-500">
                    Submitted On
                  </p>

                  <p className="mt-1 text-[12px] font-semibold text-gray-800">
                    {formatDate(selectedReview.date)}
                  </p>
                </div>

                <div className="bg-gray-50 p-3">
                  <p className="text-[10px] text-gray-500">
                    Helpful Votes
                  </p>

                  <p className="mt-1 text-[12px] font-semibold text-gray-800">
                    {selectedReview.helpful || 0}
                  </p>
                </div>
              </div>

              {selectedReview.adminReply && (
                <div className="border border-cyan-100 bg-cyan-50 p-3">
                  <p className="text-[11px] font-bold text-cyan-800">
                    Reply from PackMate
                  </p>

                  <p className="mt-1 text-[12px] leading-5 text-gray-600">
                    {selectedReview.adminReply}
                  </p>
                </div>
              )}

              {selectedReview.status === "Pending" && (
                <div className="bg-yellow-50 p-3 text-[11px] leading-5 text-yellow-700">
                  Your review is awaiting approval from our team.
                </div>
              )}

              {selectedReview.status === "Rejected" && (
                <div className="bg-red-50 p-3 text-[11px] leading-5 text-red-600">
                  Your review was not approved. Please contact support if you need more information.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteReview && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm bg-white p-5 shadow-2xl">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertCircle size={24} />
            </div>

            <h3 className="text-center text-[15px] font-bold text-gray-800">
              Delete Review?
            </h3>

            <p className="mt-2 text-center text-[11px] leading-5 text-gray-500">
              Are you sure you want to delete this pending review?
            </p>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => setDeleteReview(null)}
                className="h-9 flex-1 border border-gray-200 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={confirmDelete}
                className="h-9 flex-1 bg-red-500 text-[11px] font-semibold text-white hover:bg-red-600"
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
