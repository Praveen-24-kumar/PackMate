
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  UserRound,
  Phone,
  Mail,
  Building2,
  Package,
  Boxes,
  MessageSquare,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  Clock3,
  Headphones,
  Send,
  ClipboardList,
} from "lucide-react";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  company: "",
  products: "",
  quantity: "",
  details: "",
};

export default function Quotation() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const updateField = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Full name is required";

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      newErrors.phone = "Enter a valid 10-digit mobile number";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Enter a valid email address";
    }

    if (!form.products.trim()) {
      newErrors.products = "Please enter required products";
    }

    if (!form.quantity || Number(form.quantity) < 1) {
      newErrors.quantity = "Enter a valid quantity";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validate()) return;

    const quotation = {
      id: `QT-${Date.now()}`,
      ...form,
      quantity: Number(form.quantity),
      status: "Pending",
      date: new Date().toISOString(),
      adminNote: "",
      quotedPrice: 0,
    };

    try {
      const existing = JSON.parse(
        localStorage.getItem("packmate_quotations") || "[]"
      );

      if (!Array.isArray(existing)) {
        throw new Error("Invalid quotation data");
      }

      localStorage.setItem(
        "packmate_quotations",
        JSON.stringify([quotation, ...existing])
      );

      window.dispatchEvent(new Event("packmate-quotations-updated"));
      setSubmitted(true);
      setForm(initialForm);
    } catch (error) {
      alert("Unable to submit quotation. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#f1f3f6] px-4 py-14">
        <div className="mx-auto max-w-xl rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
            <CheckCircle2 size={36} />
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Request Submitted!
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            Thank you for choosing PackMate. Your quotation request has been
            submitted successfully. Our team will review your requirements.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="rounded-md bg-[#f0783c] px-6 py-3 text-sm font-semibold text-white hover:bg-[#e5682e]"
            >
              Continue Shopping
            </Link>

            <Link
              to="/account/quotations"
              className="rounded-md border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              My Quotations
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-5 sm:px-5">
      <div className="mx-auto max-w-6xl">

        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-xs text-gray-500">
          <Link to="/" className="hover:text-[#f0783c]">
            Home
          </Link>
          <span>/</span>
          <span className="font-semibold text-gray-800">
            Request a Quotation
          </span>
        </div>

        {/* Page Heading */}
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#f0783c]">
              <FileText size={15} />
              Business Enquiry
            </div>

            <h1 className="text-2xl font-bold text-gray-900">
              Request a Quotation
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Get competitive pricing for bulk orders and custom packaging.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-gray-600 hover:text-[#f0783c]"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1fr_310px]">

          {/* Main Form */}
          <form
            onSubmit={handleSubmit}
            className="overflow-hidden rounded-lg border border-gray-200 bg-white"
          >
            {/* Contact Details */}
            <div className="border-b border-gray-200 p-4 sm:p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-orange-50 text-[#f0783c]">
                  <UserRound size={19} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Contact Information
                  </h2>
                  <p className="text-xs text-gray-500">
                    Enter your personal and business details
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Full Name"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Enter your full name"
                  icon={<UserRound size={16} />}
                  error={errors.name}
                  required
                />

                <Field
                  label="Mobile Number"
                  name="phone"
                  value={form.phone}
                  onChange={updateField}
                  placeholder="10-digit mobile number"
                  icon={<Phone size={16} />}
                  error={errors.phone}
                  required
                  maxLength={10}
                />

                <Field
                  label="Email Address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={updateField}
                  placeholder="example@company.com"
                  icon={<Mail size={16} />}
                  error={errors.email}
                  required
                />

                <Field
                  label="Company / Business"
                  name="company"
                  value={form.company}
                  onChange={updateField}
                  placeholder="Your company name"
                  icon={<Building2 size={16} />}
                />
              </div>
            </div>

            {/* Product Requirements */}
            <div className="border-b border-gray-200 p-4 sm:p-5">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-orange-50 text-[#f0783c]">
                  <Package size={19} />
                </div>

                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Product Requirements
                  </h2>
                  <p className="text-xs text-gray-500">
                    Tell us what packaging products you need
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  label="Products Required"
                  name="products"
                  value={form.products}
                  onChange={updateField}
                  placeholder="e.g. Courier bags, boxes, tapes"
                  icon={<Boxes size={16} />}
                  error={errors.products}
                  required
                />

                <Field
                  label="Estimated Quantity"
                  name="quantity"
                  type="number"
                  value={form.quantity}
                  onChange={updateField}
                  placeholder="Enter total quantity"
                  icon={<Package size={16} />}
                  error={errors.quantity}
                  required
                  min="1"
                />
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-xs font-semibold text-gray-700">
                  Additional Requirements
                </label>

                <div className="relative">
                  <MessageSquare
                    size={16}
                    className="absolute left-3 top-3 text-gray-400"
                  />

                  <textarea
                    name="details"
                    rows={5}
                    value={form.details}
                    onChange={updateField}
                    placeholder="Mention size, material, thickness, printing, colour, finishing, delivery location and other specifications..."
                    className="w-full resize-y rounded-md border border-gray-300 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#f0783c] focus:ring-2 focus:ring-orange-100"
                  />
                </div>

                <p className="mt-1 text-[11px] text-gray-400">
                  The more details you provide, the more accurate your quotation can be.
                </p>
              </div>
            </div>

            {/* Submit */}
            <div className="flex flex-col justify-between gap-3 bg-gray-50 p-4 sm:flex-row sm:items-center sm:px-5">
              <p className="text-xs text-gray-500">
                By submitting, you agree to be contacted regarding this enquiry.
              </p>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#f0783c] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#e5682e]"
              >
                <Send size={16} />
                Submit Quotation Request
              </button>
            </div>
          </form>

          {/* Right Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-5">
            <div className="rounded-lg border border-gray-200 bg-white p-5">
              <div className="mb-4 flex items-center gap-2">
                <ClipboardList size={19} className="text-[#f0783c]" />
                <h3 className="font-bold text-gray-900">
                  Quotation Process
                </h3>
              </div>

              <div className="space-y-5">
                <ProcessStep
                  number="01"
                  title="Submit Requirements"
                  description="Share your product and quantity requirements."
                />
                <ProcessStep
                  number="02"
                  title="Our Team Reviews"
                  description="We review your specifications and pricing."
                />
                <ProcessStep
                  number="03"
                  title="Receive Quotation"
                  description="Get your quotation after our team prepares it."
                />
                <ProcessStep
                  number="04"
                  title="Confirm Your Order"
                  description="Discuss and proceed with your order."
                  last
                />
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 bg-white p-5">
              <h3 className="mb-4 font-bold text-gray-900">
                Why Choose PackMate?
              </h3>

              <div className="space-y-4">
                <InfoItem
                  icon={<ShieldCheck size={18} />}
                  title="Bulk Order Pricing"
                  description="Competitive pricing for larger quantities."
                />
                <InfoItem
                  icon={<Clock3 size={18} />}
                  title="Quick Response"
                  description="Our team will review your enquiry."
                />
                <InfoItem
                  icon={<Headphones size={18} />}
                  title="Business Support"
                  description="Assistance with your packaging requirements."
                />
              </div>
            </div>

            <div className="rounded-lg border border-orange-100 bg-orange-50 p-4">
              <p className="text-sm font-bold text-gray-800">
                Need Custom Packaging?
              </p>
              <p className="mt-1 text-xs leading-5 text-gray-600">
                Have a special box design or packaging requirement?
              </p>

              <Link
                to="/custom-packaging-request"
                className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#e5682e] hover:underline"
              >
                Request Custom Packaging
                <ArrowLeft size={13} className="rotate-180" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  icon,
  type = "text",
  error,
  required = false,
  ...props
}) {
  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>

      <div
        className={`flex items-center rounded-md border bg-white transition focus-within:border-[#f0783c] focus-within:ring-2 focus-within:ring-orange-100 ${
          error ? "border-red-400" : "border-gray-300"
        }`}
      >
        <span className="pl-3 text-gray-400">{icon}</span>

        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          {...props}
          className="h-10 w-full bg-transparent px-3 text-sm text-gray-800 outline-none placeholder:text-gray-400"
        />
      </div>

      {error && (
        <p className="mt-1 text-[11px] text-red-500">{error}</p>
      )}
    </div>
  );
}

function ProcessStep({ number, title, description, last }) {
  return (
    <div className="relative flex gap-3">
      <div className="relative flex flex-col items-center">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-xs font-bold text-[#f0783c]">
          {number}
        </div>

        {!last && (
          <div className="mt-1 min-h-7 w-px flex-1 bg-orange-100" />
        )}
      </div>

      <div className="pb-1">
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
        <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
      </div>
    </div>
  );
}

function InfoItem({ icon, title, description }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-orange-50 text-[#f0783c]">
        {icon}
      </div>

      <div>
        <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
        <p className="mt-1 text-xs leading-5 text-gray-500">{description}</p>
      </div>
    </div>
  );
}
