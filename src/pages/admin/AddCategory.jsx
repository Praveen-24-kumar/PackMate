
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  FolderTree,
  ImagePlus,
  Save,
  X,
  CheckCircle2,
} from "lucide-react";

import { categories as initialCategories } from "../../data/products";

const STORAGE_KEY = "packmate_categories";

export default function AddCategory() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    icon: "📦",
    description: "",
    image: "",
    status: "Active",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const createSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const handleSubmit = (e) => {
    e.preventDefault();

    const name = formData.name.trim();

    if (!name) {
      setError("Please enter category name.");
      return;
    }

    let savedCategories = [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      savedCategories = saved
        ? JSON.parse(saved)
        : initialCategories || [];

      if (!Array.isArray(savedCategories)) {
        savedCategories = initialCategories || [];
      }
    } catch {
      savedCategories = initialCategories || [];
    }

    const duplicate = savedCategories.some(
      (category) =>
        category.name?.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      setError("This category already exists.");
      return;
    }

    const baseSlug = createSlug(name) || "category";

    const categoryId = savedCategories.some(
      (category) => category.id === baseSlug
    )
      ? `${baseSlug}-${Date.now()}`
      : baseSlug;

    const newCategory = {
      id: categoryId,
      name,
      icon: formData.icon.trim() || "📦",
      description: formData.description.trim(),
      image: formData.image.trim(),
      status: formData.status,
      count: 0,
    };

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([newCategory, ...savedCategories])
    );

    navigate("/admin/categories");
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2px] text-orange-600">
            <FolderTree size={14} />
            Catalog Management
          </div>

          <h1 className="text-1xl font-black text-slate-900 dark:text-white sm:text-2xl">
            Add Category
          </h1>

          {/* <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Create a new product category for your store.
          </p> */}
        </div>

        
      </div>

      {/* FORM */}

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* BASIC INFORMATION */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="border-b border-slate-100 p-5 dark:border-slate-800">
            <h2 className="text-sm font-black text-slate-900 dark:text-white">
              Category Information
            </h2>

            <p className="mt-1 text-[11px] text-slate-400">
              Add the basic details of your category.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">

            {/* NAME */}

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Category Name <span className="text-red-500">*</span>
              </label>

              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Courier Bags"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* ICON */}

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Category Icon / Emoji
              </label>

              <input
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                placeholder="📦"
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />

              <p className="mt-1 text-[10px] text-slate-400">
                Example: 📦 🛍️ ✉️ 🏷️
              </p>
            </div>

            {/* STATUS */}

            <div>
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Category Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 text-xs outline-none focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* IMAGE URL */}

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Category Image URL
              </label>

              <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-800">
                <ImagePlus size={17} className="shrink-0 text-slate-400" />

                <input
                  name="image"
                  value={formData.image}
                  onChange={handleChange}
                  placeholder="https://example.com/category-image.jpg"
                  className="w-full bg-transparent text-xs outline-none dark:text-white"
                />
              </div>
            </div>

            {/* IMAGE PREVIEW */}

            {formData.image && (
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-bold text-slate-700 dark:text-slate-300">
                  Image Preview
                </p>

                <img
                  src={formData.image}
                  alt="Category preview"
                  className="h-32 w-32 rounded-xl border border-slate-200 object-cover dark:border-slate-700"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              </div>
            )}

            {/* DESCRIPTION */}

            <div className="sm:col-span-2">
              <label className="mb-2 block text-xs font-bold text-slate-700 dark:text-slate-300">
                Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                placeholder="Write a short description about this category..."
                className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs outline-none transition focus:border-orange-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-600 dark:border-red-500/20 dark:bg-red-500/10">
            {error}
          </div>
        )}

        {/* ACTIONS */}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/admin/categories"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <X size={16} />
            Cancel
          </Link>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-xs font-bold text-white shadow-lg shadow-orange-600/20 transition hover:bg-orange-700"
          >
            <Save size={16} />
            Save Category
          </button>
        </div>

      </form>
    </div>
  );
}
