
import React from "react";
import {
  Package,
  Building2,
  Phone,
  Mail,
  UserRound,
  Ruler,
  Truck,
  CheckCircle2,
  ArrowRight,
  Send,
  FileText,
} from "lucide-react";

export default function BulkOrder() {
  const [sent, setSent] = React.useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 sm:px-8 lg:px-16">

      <div className="mx-auto max-w-6xl">

        {/* HEADER */}
        <div className="mb-10 text-center">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-xs font-extrabold tracking-wider text-orange-600">
            <Building2 size={16} />
            B2B & WHOLESALE
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Request a Bulk Order Quote
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            Tell us what you need. Our team will prepare quantity-based
            pricing, GST and shipping details for your business.
          </p>

        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.8fr_1.2fr]">

          {/* LEFT INFORMATION */}
          <div className="flex flex-col gap-5">

            <div className="rounded-2xl bg-slate-900 p-7 text-white shadow-xl">

              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-600">
                <Package size={28} />
              </div>

              <h2 className="text-2xl font-extrabold">
                Bulk packaging made simple.
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                Get competitive pricing, reliable packaging materials and
                dedicated support for your business requirements.
              </p>

              <div className="mt-8 space-y-5">

                {[
                  "Competitive wholesale pricing",
                  "GST invoice support",
                  "PAN-India delivery",
                  "Custom printing options",
                  "Dedicated business assistance",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm">
                    <CheckCircle2 size={18} className="shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}

              </div>

            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6">

              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                  <FileText size={22} />
                </div>

                <div>
                  <h3 className="font-extrabold text-slate-900">
                    Need a quotation?
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Share your requirements through this form.
                  </p>
                </div>
              </div>

            </div>

          </div>

          {/* FORM / SUCCESS */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

            {sent ? (

              <div className="flex min-h-[500px] flex-col items-center justify-center text-center">

                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <CheckCircle2 size={42} />
                </div>

                <h2 className="text-2xl font-extrabold text-slate-900">
                  Request Received!
                </h2>

                <p className="mt-3 max-w-sm text-sm leading-7 text-slate-500">
                  Your bulk quote request has been submitted successfully.
                  Our sales team will contact you with a quotation.
                </p>

                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-8 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-bold text-white transition hover:bg-orange-700"
                >
                  Submit Another Request
                  <ArrowRight size={17} />
                </button>

              </div>

            ) : (

              <form onSubmit={handleSubmit} className="space-y-5">

                <div className="mb-7">
                  <h2 className="text-xl font-extrabold text-slate-900">
                    Bulk Order Details
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Fill in your business and product requirements.
                  </p>
                </div>

                {/* PERSONAL DETAILS */}
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    Your Name *
                  </label>

                  <div className="relative">
                    <UserRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      required
                      className={`${inputClass} pl-11`}
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Phone Number *
                    </label>

                    <div className="relative">
                      <Phone size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        required
                        type="tel"
                        className={`${inputClass} pl-11`}
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      Business Email *
                    </label>

                    <div className="relative">
                      <Mail size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        required
                        type="email"
                        className={`${inputClass} pl-11`}
                        placeholder="name@company.com"
                      />
                    </div>
                  </div>

                </div>

                {/* PRODUCT DETAILS */}
                <div className="border-t border-slate-100 pt-5">
                  <h3 className="mb-5 text-sm font-extrabold text-slate-900">
                    Product Requirements
                  </h3>

                  <div className="space-y-5">

                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Product / Packaging Required *
                      </label>

                      <input
                        required
                        className={inputClass}
                        placeholder="e.g. Courier bags, bubble wrap, tape..."
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Required Quantity *
                      </label>

                      <input
                        required
                        type="number"
                        min="1"
                        className={inputClass}
                        placeholder="Enter required quantity"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                      <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">
                          Size / Dimensions
                        </label>

                        <div className="relative">
                          <Ruler size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input
                            className={`${inputClass} pl-11`}
                            placeholder="e.g. 12 x 16 inch"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-bold text-slate-700">
                          Material / Thickness
                        </label>

                        <input
                          className={inputClass}
                          placeholder="e.g. 60 GSM"
                        />
                      </div>

                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Delivery Pincode
                      </label>

                      <div className="relative">
                        <Truck size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          className={`${inputClass} pl-11`}
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="Enter delivery pincode"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        Additional Requirements
                      </label>

                      <textarea
                        rows={4}
                        className={`${inputClass} resize-none`}
                        placeholder="Tell us about printing, branding, delivery or any special requirements..."
                      />
                    </div>

                  </div>
                </div>

                {/* SUBMIT */}
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-4 font-extrabold text-white shadow-lg shadow-orange-600/20 transition hover:-translate-y-0.5 hover:bg-orange-700"
                >
                  <Send size={18} />
                  Request Bulk Quote
                </button>

                <p className="text-center text-xs text-slate-400">
                  Our team will review your requirements and contact you.
                </p>

              </form>

            )}

          </div>

        </div>

      </div>
    </div>
  );
}
