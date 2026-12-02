
import React, { useRef, useState } from "react";
import {
  Package,
  Upload,
  Ruler,
  Palette,
  Printer,
  CheckCircle2,
  X,
  FileText,
  IndianRupee,
  ArrowRight,
  Info,
  Box,
  MapPin,
  Trash2,
} from "lucide-react";

const STORAGE_KEY = "packmate_custom_packaging";

const initialForm = {
  customer: "",
  email: "",
  phone: "",
  company: "",
  boxType: "Mailer Box",
  length: "",
  width: "",
  height: "",
  unit: "inches",
  material: "Corrugated Kraft",
  quantity: "",
  printing: "Full Color",
  color: "As per design",
  finish: "Matte",
  budget: "",
  message: "",
};

const boxTypes = [
  "Mailer Box",
  "Shipping Box",
  "Product Box",
  "Gift Box",
  "Corrugated Box",
  "Rigid Box",
  "Custom Shape Box",
];

const materials = [
  "Corrugated Kraft",
  "White Corrugated",
  "Duplex Board",
  "Kraft Paper",
  "Rigid Board",
  "Cardboard",
];

const printingOptions = [
  "No Printing",
  "Single Color",
  "Multi Color",
  "Full Color",
];

const finishingOptions = [
  "No Finish",
  "Matte",
  "Glossy",
  "Matte Lamination",
  "Glossy Lamination",
  "UV Coating",
  "Foil Stamping",
];

const readFileAsDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export default function CustomPackagingRequest() {
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(initialForm);
  const [designFile, setDesignFile] = useState(null);
  const [designPreview, setDesignPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successRequest, setSuccessRequest] = useState("");

  const updateField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.customer.trim()) {
      nextErrors.customer = "Customer name is required";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Enter a valid email address";
    }

    if (!form.phone.trim()) {
      nextErrors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, ""))) {
      nextErrors.phone = "Enter a valid 10-digit mobile number";
    }

    if (!form.quantity || Number(form.quantity) < 1) {
      nextErrors.quantity = "Enter a valid quantity";
    }

    ["length", "width", "height"].forEach((key) => {
      if (!form[key] || Number(form[key]) <= 0) {
        nextErrors[key] = "Enter a valid dimension";
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/jpg",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        design: "Only PNG, JPG and PDF files are supported.",
      }));
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        design: "Please upload a file smaller than 2 MB.",
      }));
      event.target.value = "";
      return;
    }

    try {
      const dataUrl = await readFileAsDataURL(file);
      setDesignFile(file);
      setDesignPreview(dataUrl);
      setErrors((prev) => ({ ...prev, design: "" }));
    } catch {
      setErrors((prev) => ({
        ...prev,
        design: "Unable to read this file. Please try again.",
      }));
    }
  };

  const removeDesign = () => {
    setDesignFile(null);
    setDesignPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSubmitting(true);

    try {
      const saved = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "[]"
      );

      const requests = Array.isArray(saved) ? saved : [];
      const requestId = `CP-${Date.now()}`;

      const newRequest = {
        id: requestId,
        ...form,
        date: new Date().toISOString().slice(0, 10),
        quantity: Number(form.quantity),
        length: Number(form.length),
        width: Number(form.width),
        height: Number(form.height),
        budget: Number(form.budget) || 0,
        quotedPrice: 0,
        status: "Pending",
        design: designPreview,
        designName: designFile?.name || "",
        designMime: designFile?.type || "",
        message: form.message,
        adminNote: "",
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([newRequest, ...requests])
      );

      setSuccessRequest(requestId);
      setForm(initialForm);
      setDesignFile(null);
      setDesignPreview("");
      setErrors({});

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Custom packaging request save failed:", error);

      setErrors((prev) => ({
        ...prev,
        submit:
          "Request save nahi ho payi. Uploaded file ka size kam karke dobara try karein.",
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-sm border border-slate-300 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-1 focus:ring-orange-100";

  const labelClass =
    "mb-1.5 block text-xs font-semibold text-slate-700";

  const FieldError = ({ name }) =>
    errors[name] ? (
      <p className="mt-1 text-[11px] text-red-500">
        {errors[name]}
      </p>
    ) : null;

  const SectionTitle = ({ icon: Icon, title, description }) => (
    <div className="mb-4 flex items-center gap-3 border-b border-slate-100 pb-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center bg-orange-50 text-orange-600">
        <Icon size={17} />
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-800">
          {title}
        </h3>
        <p className="mt-0.5 text-[10px] text-slate-500">
          {description}
        </p>
      </div>
    </div>
  );

  const SelectField = ({ label, value, name, options }) => (
    <div>
      <label className={labelClass}>{label}</label>
      <select
        className={inputClass}
        value={value}
        onChange={(e) => updateField(name, e.target.value)}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  );

  const InputField = ({
    label,
    name,
    placeholder,
    type = "text",
    min,
    step,
  }) => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type={type}
        min={min}
        step={step}
        className={inputClass}
        placeholder={placeholder}
        value={form[name]}
        onChange={(e) => updateField(name, e.target.value)}
      />
      <FieldError name={name} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f1f3f6] px-3 py-5 sm:px-5 sm:py-7">
      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADING */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-orange-600">
              PackMate Custom Solutions
            </p>

            <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              Custom Packaging Request
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Create packaging that matches your brand and business needs.
            </p>
          </div>

          <div className="flex items-center gap-2 border border-slate-200 bg-white px-3 py-2">
            <Package size={17} className="text-orange-600" />
            <span className="text-[11px] font-semibold text-slate-600">
              Made for Your Brand
            </span>
          </div>
        </div>

        {/* SUCCESS MESSAGE */}
        {successRequest && (
          <div className="mb-4 flex flex-col gap-3 border border-emerald-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 shrink-0 text-emerald-600"
                size={22}
              />

              <div>
                <h3 className="text-sm font-bold text-emerald-700">
                  Request submitted successfully!
                </h3>

                <p className="mt-1 text-xs text-slate-600">
                  Your request ID is{" "}
                  <strong>{successRequest}</strong>. Our team will
                  review your requirements and share a quotation.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setSuccessRequest("")}
              className="self-start p-1 text-slate-400 hover:text-slate-700"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {errors.submit && (
          <div className="mb-4 border border-red-200 bg-white p-3 text-xs text-red-600">
            {errors.submit}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_310px]">

            {/* LEFT FORM */}
            <div className="space-y-3">

              {/* CUSTOMER DETAILS */}
              <section className="border border-slate-200 bg-white p-4 sm:p-5">
                <SectionTitle
                  icon={MapPin}
                  title="Customer Details"
                  description="Your contact information for this quotation."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Full Name *"
                    name="customer"
                    placeholder="Enter your full name"
                  />

                  <InputField
                    label="Company Name"
                    name="company"
                    placeholder="Enter company name (optional)"
                  />

                  <InputField
                    label="Email Address *"
                    name="email"
                    type="email"
                    placeholder="name@example.com"
                  />

                  <InputField
                    label="Phone Number *"
                    name="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                  />
                </div>
              </section>

              {/* PACKAGING DETAILS */}
              <section className="border border-slate-200 bg-white p-4 sm:p-5">
                <SectionTitle
                  icon={Package}
                  title="Packaging Details"
                  description="Select your required box type, material and quantity."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectField
                    label="Packaging / Box Type"
                    name="boxType"
                    value={form.boxType}
                    options={boxTypes}
                  />

                  <SelectField
                    label="Material"
                    name="material"
                    value={form.material}
                    options={materials}
                  />
                </div>

                {/* DIMENSIONS */}
                <div className="mt-5">
                  <div className="mb-3 flex items-center gap-2">
                    <Ruler size={15} className="text-orange-600" />
                    <h4 className="text-xs font-bold text-slate-800">
                      Box Dimensions *
                    </h4>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <InputField
                      label="Length"
                      name="length"
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="0"
                    />

                    <InputField
                      label="Width"
                      name="width"
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="0"
                    />

                    <InputField
                      label="Height"
                      name="height"
                      type="number"
                      min="0"
                      step="0.1"
                      placeholder="0"
                    />

                    <SelectField
                      label="Measurement Unit"
                      name="unit"
                      value={form.unit}
                      options={["inches", "cm", "mm"]}
                    />
                  </div>

                  <p className="mt-2 text-[10px] text-slate-400">
                    Please enter internal box dimensions if possible.
                  </p>
                </div>

                <div className="mt-4 max-w-sm">
                  <InputField
                    label="Required Quantity *"
                    name="quantity"
                    type="number"
                    min="1"
                    placeholder="e.g. 500"
                  />
                </div>
              </section>

              {/* PRINTING AND FINISHING */}
              <section className="border border-slate-200 bg-white p-4 sm:p-5">
                <SectionTitle
                  icon={Printer}
                  title="Printing & Finishing"
                  description="Choose your brand printing and surface finish."
                />

                <div className="mb-4">
                  <label className={labelClass}>
                    Printing Type
                  </label>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {printingOptions.map((option) => (
                      <button
                        type="button"
                        key={option}
                        onClick={() =>
                          updateField("printing", option)
                        }
                        className={`flex items-center justify-between gap-1 border px-2 py-2.5 text-[10px] font-semibold transition ${
                          form.printing === option
                            ? "border-orange-500 bg-orange-50 text-orange-700"
                            : "border-slate-200 bg-white text-slate-600 hover:border-orange-300"
                        }`}
                      >
                        {option}

                        {form.printing === option && (
                          <CheckCircle2 size={13} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <SelectField
                    label="Color Preference"
                    name="color"
                    value={form.color}
                    options={[
                      "As per design",
                      "Black & White",
                      "Single Brand Color",
                      "Multiple Brand Colors",
                      "Custom Color Requirement",
                    ]}
                  />

                  <SelectField
                    label="Surface Finishing"
                    name="finish"
                    value={form.finish}
                    options={finishingOptions}
                  />
                </div>
              </section>

              {/* DESIGN UPLOAD */}
              <section className="border border-slate-200 bg-white p-4 sm:p-5">
                <SectionTitle
                  icon={Palette}
                  title="Upload Your Design"
                  description="Upload your logo, artwork or packaging design."
                />

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {!designFile ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition hover:border-orange-400 hover:bg-orange-50/40"
                  >
                    <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                      <Upload size={19} />
                    </div>

                    <span className="text-xs font-bold text-slate-700">
                      Click to upload your design
                    </span>

                    <span className="mt-1 text-[10px] text-slate-400">
                      PNG, JPG or PDF · Maximum 2 MB
                    </span>
                  </button>
                ) : (
                  <div className="flex flex-col gap-3 border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center">
                    {designFile.type.startsWith("image/") ? (
                      <img
                        src={designPreview}
                        alt="Uploaded design"
                        className="h-20 w-20 border border-slate-200 bg-white object-contain"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center border border-slate-200 bg-white text-red-500">
                        <FileText size={30} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-slate-700">
                        {designFile.name}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-400">
                        {(designFile.size / 1024).toFixed(0)} KB
                      </p>

                      <p className="mt-1 text-[10px] text-emerald-600">
                        <CheckCircle2 size={12} className="mr-1 inline" />
                        Design uploaded successfully
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={removeDesign}
                      className="flex items-center gap-1 self-start text-[10px] font-bold text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={13} />
                      Remove
                    </button>
                  </div>
                )}

                <FieldError name="design" />

                <div className="mt-3 flex items-start gap-2 bg-blue-50 p-3 text-[10px] leading-5 text-blue-700">
                  <Info size={14} className="mt-0.5 shrink-0" />
                  <p>
                    Design upload is optional. You can submit your
                    requirements now and share your artwork later.
                  </p>
                </div>
              </section>

              {/* BUDGET AND MESSAGE */}
              <section className="border border-slate-200 bg-white p-4 sm:p-5">
                <SectionTitle
                  icon={IndianRupee}
                  title="Budget & Additional Requirements"
                  description="Share your estimated budget and special instructions."
                />

                <div className="grid gap-3 sm:grid-cols-2">
                  <InputField
                    label="Approximate Budget (₹)"
                    name="budget"
                    type="number"
                    min="0"
                    placeholder="Enter total budget"
                  />

                  <div className="flex items-end">
                    <div className="w-full bg-orange-50 p-3 text-[10px] leading-5 text-orange-700">
                      <Box size={15} className="mb-1" />
                      Our team will review your material, quantity
                      and design before preparing a quotation.
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <label className={labelClass}>
                    Additional Message / Special Instructions
                  </label>

                  <textarea
                    rows={4}
                    className={`${inputClass} resize-none`}
                    placeholder="Tell us about your packaging requirements..."
                    value={form.message}
                    onChange={(e) =>
                      updateField("message", e.target.value)
                    }
                  />
                </div>
              </section>

              {/* MOBILE SUBMIT */}
              <div className="border border-slate-200 bg-white p-4 lg:hidden">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 bg-orange-600 px-5 py-3 text-xs font-bold uppercase text-white transition hover:bg-orange-700 disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                  {!submitting && <ArrowRight size={16} />}
                </button>

                <p className="mt-2 text-center text-[10px] text-slate-400">
                  This is a quotation request, not a confirmed order.
                </p>
              </div>
            </div>

            {/* RIGHT: REQUEST SUMMARY */}
            <aside className="space-y-3 lg:sticky lg:top-5">

              <div className="border border-slate-200 bg-white">
                <div className="border-b border-slate-200 px-4 py-3">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                    Request Summary
                  </h3>
                </div>

                <div className="space-y-3 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">Box Type</span>
                    <span className="text-right font-semibold text-slate-800">
                      {form.boxType}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">Material</span>
                    <span className="text-right font-semibold text-slate-800">
                      {form.material}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500">Quantity</span>
                    <span className="font-semibold text-slate-800">
                      {form.quantity || "Not entered"}
                    </span>
                  </div>

                  <div className="border-t border-dashed border-slate-200 pt-3">
                    <p className="mb-2 text-[10px] font-bold uppercase text-slate-500">
                      Dimensions
                    </p>

                    <p className="text-xs font-semibold text-slate-800">
                      {form.length || "-"} × {form.width || "-"} ×{" "}
                      {form.height || "-"} {form.unit}
                    </p>
                  </div>

                  <div className="border-t border-dashed border-slate-200 pt-3">
                    <div className="flex justify-between gap-2 text-xs">
                      <span className="text-slate-500">Printing</span>
                      <span className="font-semibold text-slate-800">
                        {form.printing}
                      </span>
                    </div>

                    <div className="mt-3 flex justify-between gap-2 text-xs">
                      <span className="text-slate-500">Finishing</span>
                      <span className="font-semibold text-slate-800">
                        {form.finish}
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-slate-200 pt-3">
                    <p className="text-[10px] text-slate-500">
                      Estimated Budget
                    </p>

                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {form.budget
                        ? `₹${Number(form.budget).toLocaleString("en-IN")}`
                        : "Not specified"}
                    </p>
                  </div>

                  <div className="bg-orange-50 p-3">
                    <p className="text-[11px] font-bold text-orange-700">
                      Final Price: To Be Quoted
                    </p>

                    <p className="mt-1 text-[10px] leading-4 text-orange-600">
                      Our team will calculate the final quotation
                      after reviewing your requirements.
                    </p>
                  </div>
                </div>
              </div>

              {/* SUBMIT BUTTON DESKTOP */}
              <div className="hidden border border-slate-200 bg-white p-4 lg:block">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 bg-orange-600 px-4 py-3 text-xs font-bold uppercase text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Submit Request"}
                  {!submitting && <ArrowRight size={16} />}
                </button>

                <p className="mt-3 text-center text-[10px] leading-4 text-slate-400">
                  By submitting, you are requesting a quotation.
                  This is not a confirmed order.
                </p>
              </div>

              {/* SUPPORT INFO */}
              <div className="border border-slate-200 bg-white p-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    size={16}
                    className="text-emerald-600"
                  />
                  <h4 className="text-xs font-bold text-slate-800">
                    What happens next?
                  </h4>
                </div>

                <ul className="mt-3 space-y-2 text-[10px] leading-4 text-slate-500">
                  <li>1. Our team reviews your requirements.</li>
                  <li>2. We prepare a custom quotation.</li>
                  <li>3. You review and approve the quotation.</li>
                  <li>4. Production starts after confirmation.</li>
                </ul>
              </div>
            </aside>
          </div>
        </form>
      </div>
    </div>
  );
}
