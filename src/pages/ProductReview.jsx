
import React, { useState } from "react";
import { useLocation, useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  Star,
  ArrowLeft,
  Send,
  MessageSquare,
  Package,
  CheckCircle2,
  UserRound,
  ShoppingBag,
  ShieldCheck,
  ThumbsUp,
  Truck,
  Sparkles,
  ChevronRight,
} from "lucide-react";

const STORAGE_KEY = "packmate_reviews";

const readReviews = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

const getUser = () => {
  try {
    return JSON.parse(
      localStorage.getItem("packmate_user") ||
      localStorage.getItem("user") ||
      "{}"
    );
  } catch {
    return {};
  }
};

const ratingLabels = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

export default function ProductReview() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const productFromState = location.state?.product || {};
  const savedUser = getUser();

  const productId =
    productFromState.id ||
    productFromState.productId ||
    searchParams.get("productId") ||
    "";

  const productName =
    productFromState.name ||
    productFromState.title ||
    productFromState.productName ||
    searchParams.get("productName") ||
    "";

  const productImage =
    productFromState.image ||
    productFromState.imageUrl ||
    productFromState.thumbnail ||
    "";

  const orderId =
    location.state?.orderId ||
    searchParams.get("orderId") ||
    "";

  const [customer, setCustomer] = useState(
    savedUser.name ||
    savedUser.fullName ||
    savedUser.firstName ||
    ""
  );

  const [email, setEmail] = useState(
    savedUser.email || savedUser.Email || ""
  );

  const [product, setProduct] = useState(productName);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [reviewId, setReviewId] = useState("");

  const activeRating = hoverRating || rating;

  const validate = () => {
    const newErrors = {};

    if (!customer.trim()) {
      newErrors.customer = "Please enter your name.";
    }

    if (!email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email.";
    }

    if (!product.trim()) {
      newErrors.product = "Please enter product name.";
    }

    if (!rating) {
      newErrors.rating = "Please select a star rating.";
    }

    if (!title.trim()) {
      newErrors.title = "Please enter review title.";
    }

    if (comment.trim().length < 10) {
      newErrors.comment = "Review must contain at least 10 characters.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    const reviews = readReviews();
    const normalizedEmail = email.trim().toLowerCase();

    const alreadyReviewed = reviews.some(
      (review) =>
        String(review.productId || "") === String(productId || "CUSTOM-PRODUCT") &&
        String(review.email || "").toLowerCase() === normalizedEmail
    );

    if (alreadyReviewed) {
      setErrors({
        submit: "You have already submitted a review for this product.",
      });
      return;
    }

    const newReviewId = `REV-${Date.now()}`;

    const newReview = {
      id: newReviewId,
      customer: customer.trim(),
      email: email.trim(),
      product: product.trim(),
      productId: productId || "CUSTOM-PRODUCT",
      orderId,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      date: new Date().toISOString().slice(0, 10),
      status: "Pending",
      helpful: 0,
      adminReply: "",
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([newReview, ...reviews])
      );

      window.dispatchEvent(new Event("packmate-reviews-updated"));

      setReviewId(newReviewId);
      setSubmitted(true);
      setErrors({});
    } catch {
      setErrors({
        submit: "Unable to save review. Please try again.",
      });
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#f1f3f6] px-4 py-10 flex items-center justify-center">
        <div className="w-full max-w-lg bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">

          <div className="h-2 bg-green-500" />

          <div className="p-7 md:p-9 text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
              <CheckCircle2 size={42} className="text-green-600" />
            </div>

            <h2 className="text-2xl font-extrabold text-gray-900 mt-5">
              Thank You!
            </h2>

            <p className="text-sm text-gray-500 leading-6 mt-2">
              Your product review has been submitted successfully. We
              appreciate you sharing your experience with PackMate.
            </p>

            <div className="mt-6 bg-orange-50 border border-orange-100 rounded-xl p-4 text-left">
              <div className="flex justify-between items-center gap-3">
                <span className="text-xs text-gray-500">Review Status</span>
                <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-[10px] font-bold">
                  Pending Approval
                </span>
              </div>

              <div className="mt-3">
                <p className="text-[10px] text-gray-500">Review ID</p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {reviewId}
                </p>
              </div>

              <div className="mt-3">
                <p className="text-[10px] text-gray-500">Product</p>
                <p className="text-sm font-bold text-gray-800 mt-1">
                  {product}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={() => navigate("/")}
                className="h-11 w-full rounded-lg bg-[#f0783c] text-sm font-bold text-white hover:bg-[#e5682e] transition"
              >
                Continue Shopping
              </button>

              <button
                onClick={() => navigate(-1)}
                className="h-11 w-full rounded-lg border border-gray-200 text-sm font-bold text-gray-600 hover:bg-gray-50 transition"
              >
                Go Back
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f3f6] py-5 md:py-8">
      <div className="max-w-5xl mx-auto px-3 md:px-5">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
          <Link to="/" className="hover:text-[#f0783c]">
            Home
          </Link>
          <ChevronRight size={13} />
          <span>Write a Review</span>
        </div>

        {/* Page Header */}
        <div className="mb-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-orange-100 flex items-center justify-center">
              <MessageSquare size={22} className="text-[#f0783c]" />
            </div>

            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">
                Write a Product Review
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                Share your experience and help other buyers.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Main Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>
              <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">

                <div className="px-4 md:px-6 py-4 border-b border-gray-100">
                  <h2 className="text-sm font-extrabold text-gray-900">
                    Customer Feedback
                  </h2>
                  <p className="text-[11px] text-gray-500 mt-1">
                    Fields marked with * are required.
                  </p>
                </div>

                <div className="p-4 md:p-6 space-y-6">

                  {/* Customer Information */}
                  <section>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-4">
                      <UserRound size={17} className="text-[#f0783c]" />
                      Customer Information
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                          Your Name *
                        </label>
                        <input
                          value={customer}
                          onChange={(e) => setCustomer(e.target.value)}
                          placeholder="Enter your name"
                          className="w-full h-10 rounded-lg border border-gray-200 px-3 text-xs outline-none focus:border-[#f0783c]"
                        />
                        {errors.customer && (
                          <p className="text-[10px] text-red-500 mt-1">
                            {errors.customer}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Enter your email"
                          className="w-full h-10 rounded-lg border border-gray-200 px-3 text-xs outline-none focus:border-[#f0783c]"
                        />
                        {errors.email && (
                          <p className="text-[10px] text-red-500 mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  <div className="border-t border-gray-100" />

                  {/* Product Information */}
                  <section>
                    <h3 className="flex items-center gap-2 text-sm font-bold text-gray-800 mb-4">
                      <ShoppingBag size={17} className="text-[#f0783c]" />
                      Product Information
                    </h3>

                    <div className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 border border-gray-100">
                      <div className="w-14 h-14 shrink-0 bg-white border border-gray-100 rounded-lg flex items-center justify-center overflow-hidden">
                        {productImage ? (
                          <img
                            src={productImage}
                            alt={product}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Package size={25} className="text-gray-300" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-gray-400 font-semibold uppercase">
                          Product Name
                        </p>

                        <input
                          value={product}
                          onChange={(e) => setProduct(e.target.value)}
                          placeholder="Enter product name"
                          readOnly={Boolean(productName)}
                          className="w-full bg-transparent text-sm font-bold text-gray-800 outline-none mt-1 read-only:cursor-default"
                        />

                        {productId && (
                          <p className="text-[10px] text-gray-400 mt-1">
                            Product ID: {productId}
                          </p>
                        )}
                      </div>
                    </div>

                    {errors.product && (
                      <p className="text-[10px] text-red-500 mt-1">
                        {errors.product}
                      </p>
                    )}

                    {orderId && (
                      <p className="text-[10px] text-gray-400 mt-2">
                        Order ID: {orderId}
                      </p>
                    )}
                  </section>

                  <div className="border-t border-gray-100" />

                  {/* Rating */}
                  <section>
                    <h3 className="text-sm font-bold text-gray-800 mb-2">
                      Rate This Product *
                    </h3>

                    <p className="text-xs text-gray-500 mb-4">
                      Select how satisfied you are with this product.
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onMouseEnter={() => setHoverRating(value)}
                          onMouseLeave={() => setHoverRating(0)}
                          onFocus={() => setHoverRating(value)}
                          onBlur={() => setHoverRating(0)}
                          onClick={() => setRating(value)}
                          aria-label={`${value} star rating`}
                          className="w-10 h-10 rounded-lg hover:bg-orange-50 flex items-center justify-center transition"
                        >
                          <Star
                            size={29}
                            className={
                              value <= activeRating
                                ? "fill-amber-400 text-amber-400"
                                : "fill-gray-100 text-gray-300"
                            }
                          />
                        </button>
                      ))}

                      {activeRating > 0 && (
                        <span className="ml-2 text-xs font-bold text-gray-700">
                          {ratingLabels[activeRating]}
                        </span>
                      )}
                    </div>

                    {errors.rating && (
                      <p className="text-[10px] text-red-500 mt-2">
                        {errors.rating}
                      </p>
                    )}
                  </section>

                  <div className="border-t border-gray-100" />

                  {/* Review Title */}
                  <section>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Review Title *
                    </label>

                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      maxLength={100}
                      placeholder="Example: Excellent product quality"
                      className="w-full h-10 rounded-lg border border-gray-200 px-3 text-xs outline-none focus:border-[#f0783c]"
                    />

                    <div className="flex justify-between mt-1">
                      {errors.title ? (
                        <p className="text-[10px] text-red-500">
                          {errors.title}
                        </p>
                      ) : (
                        <span />
                      )}

                      <span className="text-[10px] text-gray-400">
                        {title.length}/100
                      </span>
                    </div>
                  </section>

                  {/* Review Description */}
                  <section>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                      Your Review *
                    </label>

                    <textarea
                      rows={5}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      maxLength={1000}
                      placeholder="Tell us about product quality, packaging, delivery and your overall experience..."
                      className="w-full resize-none rounded-lg border border-gray-200 p-3 text-xs leading-5 outline-none focus:border-[#f0783c]"
                    />

                    <div className="flex justify-between mt-1">
                      {errors.comment ? (
                        <p className="text-[10px] text-red-500">
                          {errors.comment}
                        </p>
                      ) : (
                        <p className="text-[10px] text-gray-400">
                          Minimum 10 characters
                        </p>
                      )}

                      <span className="text-[10px] text-gray-400">
                        {comment.length}/1000
                      </span>
                    </div>
                  </section>

                  {/* Submit Error */}
                  {errors.submit && (
                    <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-3 text-xs text-red-600">
                      {errors.submit}
                    </div>
                  )}

                  {/* Approval Note */}
                  <div className="flex gap-3 rounded-lg border border-orange-100 bg-orange-50 p-3">
                    <ShieldCheck size={19} className="shrink-0 text-[#f0783c]" />
                    <p className="text-[11px] leading-5 text-orange-800">
                      Your review will be published after admin approval.
                      Please share honest and helpful feedback.
                    </p>
                  </div>

                  {/* Buttons */}
                  <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 border-t border-gray-100 pt-5">
                    <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="h-10 px-6 rounded-lg border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      className="h-10 px-6 rounded-lg bg-[#f0783c] text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#e5682e] transition"
                    >
                      <Send size={15} />
                      Submit Review
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4">

            {/* Tips */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles size={18} className="text-[#f0783c]" />
                <h3 className="text-sm font-extrabold text-gray-900">
                  Review Tips
                </h3>
              </div>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-orange-50 flex items-center justify-center shrink-0">
                    <Star size={17} className="text-orange-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Be Honest
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 leading-5">
                      Share your genuine product experience.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <Package size={17} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Mention Product Quality
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 leading-5">
                      Talk about material, quality and usability.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center shrink-0">
                    <Truck size={17} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Share Delivery Experience
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 leading-5">
                      Tell other buyers about your delivery experience.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-lg bg-purple-50 flex items-center justify-center shrink-0">
                    <ThumbsUp size={17} className="text-purple-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Help Other Buyers
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 leading-5">
                      Write useful details to help customers choose.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Review Process */}
            <div className="bg-white border border-gray-200 rounded-xl p-5">
              <h3 className="text-sm font-extrabold text-gray-900 mb-4">
                What Happens Next?
              </h3>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-orange-100 text-[#f0783c] flex items-center justify-center text-xs font-bold shrink-0">
                    1
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Submit Review
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Your feedback is saved.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-orange-100 text-[#f0783c] flex items-center justify-center text-xs font-bold shrink-0">
                    2
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Admin Approval
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Our team reviews your feedback.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold shrink-0">
                    3
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-800">
                      Published
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1">
                      Approved reviews become visible.
                    </p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="text-center mt-6">
          <p className="text-[11px] text-gray-400">
            Thank you for choosing PackMate.
          </p>
        </div>
      </div>
    </div>
  );
}
