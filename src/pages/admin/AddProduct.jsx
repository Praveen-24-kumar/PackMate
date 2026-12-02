
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  ImagePlus,
  Plus,
  Trash2,
  Save,
  X,
} from "lucide-react";
import { categories } from "../../data/products";

const STORAGE_KEY = "packmate_products";

const initialForm = {
  name: "",
  slug: "",
  category: "courier",
  material: "",
  size: "",
  thickness: "",
  packSize: 100,
  price: "",
  mrp: "",
  moq: 100,
  rating: 0,
  reviews: 0,
  stock: 0,
  badge: "",
  image: "",
  description: "",
  tiers: [{ min: 1, max: 99, price: "" }],
};

const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AddProduct() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:ring-orange-950";

  const updateField = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateTier = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      tiers: prev.tiers.map((tier, i) =>
        i === index ? { ...tier, [field]: value } : tier
      ),
    }));
  };

  const addTier = () => {
    setForm((prev) => ({
      ...prev,
      tiers: [
        ...prev.tiers,
        {
          min: "",
          max: 999999,
          price: "",
        },
      ],
    }));
  };

  const removeTier = (index) => {
    setForm((prev) => ({
      ...prev,
      tiers: prev.tiers.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter product name.");
      return;
    }

    if (Number(form.price) <= 0) {
      alert("Please enter a valid selling price.");
      return;
    }

    if (Number(form.mrp) > 0 && Number(form.mrp) < Number(form.price)) {
      alert("MRP should not be less than selling price.");
      return;
    }

    const validTiers = form.tiers
      .filter(
        (tier) =>
          tier.min !== "" &&
          tier.max !== "" &&
          tier.price !== ""
      )
      .map((tier) => [
        Number(tier.min),
        Number(tier.max),
        Number(tier.price),
      ]);

    for (const tier of validTiers) {
      if (
        tier[0] < 1 ||
        tier[1] < tier[0] ||
        tier[2] < 0
      ) {
        alert("Please check your bulk tier pricing values.");
        return;
      }
    }

    setSaving(true);

    try {
      const existingProducts = JSON.parse(
        localStorage.getItem(STORAGE_KEY) || "null"
      );

      const productList = Array.isArray(existingProducts)
        ? existingProducts
        : [];

      const productData = {
        id: `p${Date.now()}`,
        name: form.name.trim(),
        slug: slugify(form.slug || form.name),
        category: form.category,
        material: form.material.trim(),
        size: form.size.trim(),
        thickness: form.thickness.trim(),
        packSize: Number(form.packSize) || 1,
        price: Number(form.price),
        mrp: Number(form.mrp) || 0,
        moq: Number(form.moq) || 1,
        rating: Number(form.rating) || 0,
        reviews: Number(form.reviews) || 0,
        stock: Number(form.stock) || 0,
        badge: form.badge.trim(),
        image: form.image.trim(),
        description: form.description.trim(),
        tiers: validTiers,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([productData, ...productList])
      );

      alert("Product added successfully!");
      navigate("/admin/products");
    } catch (error) {
      console.error("Product save error:", error);
      alert("Unable to save product. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50  dark:bg-slate-950">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          

          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-600">
            <Package size={15} />
            Catalog Management
          </div>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
            Add New Product
          </h1>

          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Add a new packaging product to your store catalog.
          </p>
        </div>

        
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <FormSection
          number="01"
          title="Basic Information"
          description="Enter the basic details of your product."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Product Name *">
              <input
                required
                value={form.name}
                onChange={(e) => {
                  const name = e.target.value;

                  setForm((prev) => ({
                    ...prev,
                    name,
                    slug:
                      !prev.slug ||
                      prev.slug === slugify(prev.name)
                        ? slugify(name)
                        : prev.slug,
                  }));
                }}
                placeholder="e.g. Tamper Proof Courier Bags"
                className={inputClass}
              />
            </FormField>

            <FormField label="Product Slug">
              <input
                value={form.slug}
                onChange={(e) => updateField("slug", e.target.value)}
                placeholder="tamper-proof-courier-bags"
                className={inputClass}
              />
            </FormField>

            <FormField label="Category *">
              <select
                required
                value={form.category}
                onChange={(e) =>
                  updateField("category", e.target.value)
                }
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="Product Badge">
              <input
                value={form.badge}
                onChange={(e) => updateField("badge", e.target.value)}
                placeholder="Best Seller, Popular, Bulk Deal..."
                className={inputClass}
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Product Description">
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    updateField("description", e.target.value)
                  }
                  placeholder="Write a detailed product description..."
                  className={inputClass}
                />
              </FormField>
            </div>
          </div>
        </FormSection>

        {/* Specifications */}
        <FormSection
          number="02"
          title="Product Specifications"
          description="Add product material, size and packaging details."
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <FormField label="Material">
              <input
                value={form.material}
                onChange={(e) => updateField("material", e.target.value)}
                placeholder="LDPE, BOPP, PE..."
                className={inputClass}
              />
            </FormField>

            <FormField label="Product Size">
              <input
                value={form.size}
                onChange={(e) => updateField("size", e.target.value)}
                placeholder="10 x 12 inch"
                className={inputClass}
              />
            </FormField>

            <FormField label="Thickness">
              <input
                value={form.thickness}
                onChange={(e) =>
                  updateField("thickness", e.target.value)
                }
                placeholder="60 Micron"
                className={inputClass}
              />
            </FormField>

            <FormField label="Pack Size">
              <input
                type="number"
                min="1"
                required
                value={form.packSize}
                onChange={(e) =>
                  updateField("packSize", e.target.value)
                }
                className={inputClass}
              />
            </FormField>

            <FormField label="Minimum Order Quantity (MOQ)">
              <input
                type="number"
                min="1"
                required
                value={form.moq}
                onChange={(e) => updateField("moq", e.target.value)}
                className={inputClass}
              />
            </FormField>

            <FormField label="Available Stock">
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => updateField("stock", e.target.value)}
                className={inputClass}
              />
            </FormField>
          </div>
        </FormSection>

        {/* Pricing */}
        <FormSection
          number="03"
          title="Pricing Information"
          description="Set product selling price and maximum retail price."
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <FormField label="Selling Price (₹) *">
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(e) => updateField("price", e.target.value)}
                placeholder="499"
                className={inputClass}
              />
            </FormField>

            <FormField label="MRP (₹)">
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.mrp}
                onChange={(e) => updateField("mrp", e.target.value)}
                placeholder="699"
                className={inputClass}
              />
            </FormField>

            <FormField label="Rating">
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                value={form.rating}
                onChange={(e) => updateField("rating", e.target.value)}
                className={inputClass}
              />
            </FormField>

            <FormField label="Review Count">
              <input
                type="number"
                min="0"
                value={form.reviews}
                onChange={(e) => updateField("reviews", e.target.value)}
                className={inputClass}
              />
            </FormField>
          </div>
        </FormSection>

        {/* Bulk Pricing */}
        <FormSection
          number="04"
          title="Bulk Tier Pricing"
          description="Set different unit prices for different order quantities."
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Example: 100–499 units at ₹4.49 per unit.
            </p>

            <button
              type="button"
              onClick={addTier}
              className="inline-flex items-center gap-2 rounded-xl bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-700 transition hover:bg-orange-100 dark:bg-orange-950/40 dark:text-orange-300"
            >
              <Plus size={15} />
              Add Price Tier
            </button>
          </div>

          <div className="space-y-3">
            {form.tiers.map((tier, index) => (
              <div
                key={index}
                className="grid grid-cols-1 items-end gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_1fr_auto] dark:border-slate-700 dark:bg-slate-800/50"
              >
                <FormField label="Minimum Quantity">
                  <input
                    type="number"
                    min="1"
                    value={tier.min}
                    onChange={(e) =>
                      updateTier(index, "min", e.target.value)
                    }
                    placeholder="1"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Maximum Quantity">
                  <input
                    type="number"
                    min="1"
                    value={tier.max}
                    onChange={(e) =>
                      updateTier(index, "max", e.target.value)
                    }
                    placeholder="99"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Unit Price (₹)">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={tier.price}
                    onChange={(e) =>
                      updateTier(index, "price", e.target.value)
                    }
                    placeholder="4.99"
                    className={inputClass}
                  />
                </FormField>

                <button
                  type="button"
                  disabled={form.tiers.length === 1}
                  onClick={() => removeTier(index)}
                  className="mb-0.5 rounded-xl p-3 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-red-950/30"
                  title="Remove tier"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </FormSection>

        {/* Image */}
        <FormSection
          number="05"
          title="Product Image"
          description="Add the main product image URL."
        >
          <FormField label="Image URL">
            <div className="relative">
              <ImagePlus
                size={17}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={form.image}
                onChange={(e) => updateField("image", e.target.value)}
                placeholder="https://example.com/product-image.jpg"
                className={`${inputClass} pl-10`}
              />
            </div>
          </FormField>

          {form.image && (
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <img
                src={form.image}
                alt="Product preview"
                className="h-28 w-28 rounded-xl border border-slate-200 bg-slate-100 object-cover dark:border-slate-700 dark:bg-slate-800"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />

              <div>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Image Preview
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  This image will be displayed in the product catalog.
                </p>
              </div>
            </div>
          )}
        </FormSection>

        {/* Bottom Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row dark:border-slate-800 dark:bg-slate-900">
          <Link
            to="/admin/products"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Save size={17} />
            {saving ? "Saving..." : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );
}

function FormSection({ number, title, description, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-start gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-sm font-bold text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
          {number}
        </div>

        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {title}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {description}
          </p>
        </div>
      </div>

      {children}
    </section>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </label>
      {children}
    </div>
  );
}
