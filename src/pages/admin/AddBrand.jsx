
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Tags,
  Image,
  Globe,
  FileText,
  Save,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "packmate_brands";

export default function AddBrand() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    slug: "",
    logo: "",
    website: "",
    description: "",
    status: "Active",
  });

  const [errors, setErrors] = useState({});

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white";

  const updateField = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value,
      ...(field === "name" && !prev.slug
        ? {
            slug: value
              .toLowerCase()
              .trim()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, ""),
          }
        : {}),
    }));

    setErrors(prev => ({ ...prev, [field]: "" }));
  };

  const resetForm = () => {
    setForm({
      name: "",
      slug: "",
      logo: "",
      website: "",
      description: "",
      status: "Active",
    });
    setErrors({});
  };

  const handleSubmit = e => {
    e.preventDefault();

    const newErrors = {};

    if (!form.name.trim()) {
      newErrors.name = "Brand name is required.";
    }

    if (!form.slug.trim()) {
      newErrors.slug = "Brand slug is required.";
    }

    if (form.website && !/^https?:\/\/.+/i.test(form.website)) {
      newErrors.website = "Enter a valid website URL starting with http:// or https://.";
    }

    if (form.logo && !/^https?:\/\/.+/i.test(form.logo)) {
      newErrors.logo = "Enter a valid logo URL starting with http:// or https://.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    let existingBrands = [];

    try {
      existingBrands = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(existingBrands)) existingBrands = [];
    } catch {
      existingBrands = [];
    }

    const duplicate = existingBrands.some(
      brand =>
        brand.name?.toLowerCase() === form.name.trim().toLowerCase() ||
        brand.slug?.toLowerCase() === form.slug.trim().toLowerCase()
    );

    if (duplicate) {
      setErrors({
        name: "Brand name or slug already exists.",
        slug: "Brand name or slug already exists.",
      });
      return;
    }

    const newBrand = {
      id: `brand-${Date.now()}`,
      name: form.name.trim(),
      slug: form.slug.trim().toLowerCase(),
      logo: form.logo.trim(),
      website: form.website.trim(),
      description: form.description.trim(),
      status: form.status,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([newBrand, ...existingBrands])
    );

    navigate("/admin/brands");
  };

  return (
    <div className="min-h-screen space-y-6 p-4 md:p-6">

      {/* Header */}
      <div>
        <Link
          to="/admin/brands"
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
        >
          <ArrowLeft size={17} />
          Back to Brands
        </Link>

        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="mb-1 text-sm text-slate-500">
              Dashboard / Brands / Add Brand
            </div>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Add New Brand
            </h1>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Create a new brand for your packaging products.
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Main Form */}
        <div className="space-y-6 xl:col-span-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
            <div className="mb-6 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600 dark:bg-orange-500/10">
                <Tags size={20} />
              </div>

              <div>
                <h2 className="font-bold text-slate-900 dark:text-white">
                  Brand Information
                </h2>
                <p className="text-xs text-slate-500">
                  Basic details of your brand
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <FormField label="Brand Name *" error={errors.name}>
                <input
                  className={inputClass}
                  placeholder="e.g. SafePack"
                  value={form.name}
                  onChange={e => updateField("name", e.target.value)}
                />
              </FormField>

              <FormField label="Brand Slug *" error={errors.slug}>
                <input
                  className={inputClass}
                  placeholder="e.g. safepack"
                  value={form.slug}
                  onChange={e => updateField("slug", e.target.value)}
                />
              </FormField>

              <FormField label="Brand Logo URL" error={errors.logo}>
                <div className="relative">
                  <Image
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    className={`${inputClass} pl-10`}
                    placeholder="https://example.com/logo.png"
                    value={form.logo}
                    onChange={e => updateField("logo", e.target.value)}
                  />
                </div>
              </FormField>

              <FormField label="Website URL" error={errors.website}>
                <div className="relative">
                  <Globe
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    className={`${inputClass} pl-10`}
                    placeholder="https://example.com"
                    value={form.website}
                    onChange={e => updateField("website", e.target.value)}
                  />
                </div>
              </FormField>

              <div className="md:col-span-2">
                <FormField label="Brand Description">
                  <div className="relative">
                    <FileText
                      size={17}
                      className="absolute left-3 top-4 text-slate-400"
                    />
                    <textarea
                      rows="5"
                      className={`${inputClass} resize-none pl-10`}
                      placeholder="Write a short description about this brand..."
                      value={form.description}
                      onChange={e => updateField("description", e.target.value)}
                    />
                  </div>
                </FormField>
              </div>

            </div>
          </div>

          {/* Status */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-6">
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white">
              Brand Status
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {["Active", "Inactive"].map(status => (
                <button
                  type="button"
                  key={status}
                  onClick={() => updateField("status", status)}
                  className={`rounded-xl border p-4 text-left transition ${
                    form.status === status
                      ? "border-orange-500 bg-orange-50 ring-2 ring-orange-100 dark:bg-orange-500/10"
                      : "border-slate-200 hover:border-slate-300 dark:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 dark:text-white">
                      {status}
                    </span>

                    <span className={`h-3 w-3 rounded-full ${
                      status === "Active" ? "bg-green-500" : "bg-red-500"
                    }`} />
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    {status === "Active"
                      ? "Brand is available for use."
                      : "Brand is currently disabled."}
                  </p>
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Preview */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="mb-4 font-bold text-slate-900 dark:text-white">
              Brand Preview
            </h2>

            <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-center dark:border-slate-700">
              <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-orange-50 text-orange-600 dark:bg-orange-500/10">
                {form.logo ? (
                  <img
                    src={form.logo}
                    alt="Brand logo preview"
                    className="h-full w-full object-contain"
                    onError={e => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <Tags size={35} />
                )}
              </div>

              <h3 className="font-bold text-slate-900 dark:text-white">
                {form.name || "Brand Name"}
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                {form.slug || "brand-slug"}
              </p>

              <span className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                form.status === "Active"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-600"
              }`}>
                {form.status}
              </span>

              <p className="mt-4 break-words text-sm text-slate-500">
                {form.description || "Your brand description will appear here."}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-orange-100 bg-orange-50 p-5 dark:border-orange-500/20 dark:bg-orange-500/10">
            <h3 className="font-bold text-orange-800 dark:text-orange-300">
              Brand Guidelines
            </h3>

            <ul className="mt-3 space-y-2 text-xs text-orange-700 dark:text-orange-200">
              <li>• Use a unique brand name.</li>
              <li>• Keep the slug simple and URL-friendly.</li>
              <li>• Use a publicly accessible logo URL.</li>
              <li>• Add a short and clear description.</li>
            </ul>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800 sm:flex-row xl:col-span-3">
          <button
            type="button"
            onClick={resetForm}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            <RotateCcw size={17} />
            Reset
          </button>

          <Link
            to="/admin/brands"
            className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
          >
            <Save size={17} />
            Save Brand
          </button>
        </div>

      </form>
    </div>
  );
}

function FormField({ label, error, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
