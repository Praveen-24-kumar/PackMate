import React from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Percent,
  Factory,
  MessageSquareQuote,
  Package,
  ShoppingBag,
  Headphones,
  BadgeCheck,
  Boxes,
  UserRound,
  Heart,
  MapPin,
  Star,
  Bell,
  FileText,
} from "lucide-react";

import { categories, products } from "../data/products";
import ProductCard from "../components/ProductCard";

const benefits = [
  {
    icon: <Percent size={21} />,
    title: "Bulk Pricing",
    description: "Better prices on larger quantities.",
  },
  {
    icon: <Factory size={21} />,
    title: "Custom Printing",
    description: "Packaging designed for your brand.",
  },
  {
    icon: <Truck size={21} />,
    title: "Pan-India Delivery",
    description: "Delivery support across India.",
  },
  {
    icon: <MessageSquareQuote size={21} />,
    title: "Business Support",
    description: "Help for all your packaging needs.",
  },
];

const accountLinks = [
  {
    title: "My Dashboard",
    description: "Your account overview",
    icon: <UserRound size={20} />,
    path: "/account/dashboard",
  },
  {
    title: "My Orders",
    description: "Track your orders",
    icon: <ShoppingBag size={20} />,
    path: "/account/orders",
  },
  {
    title: "My Wishlist",
    description: "Your saved products",
    icon: <Heart size={20} />,
    path: "/account/wishlist",
  },
  {
    title: "My Profile",
    description: "Manage your details",
    icon: <UserRound size={20} />,
    path: "/account/profile",
  },
  {
    title: "My Addresses",
    description: "Manage delivery addresses",
    icon: <MapPin size={20} />,
    path: "/account/addresses",
  },
  {
    title: "My Reviews",
    description: "Your product reviews",
    icon: <Star size={20} />,
    path: "/account/reviews",
  },
  {
    title: "My Quotations",
    description: "Check quote requests",
    icon: <FileText size={20} />,
    path: "/account/quotations",
  },
  {
    title: "Notifications",
    description: "Order and payment updates",
    icon: <Bell size={20} />,
    path: "/account/notifications",
  },
  {
    title: "Help & Support",
    description: "Get assistance",
    icon: <Headphones size={20} />,
    path: "/account/support",
  },
];

const businessTypes = [
  "Amazon Sellers",
  "Flipkart Sellers",
  "Myntra Sellers",
  "Meesho Sellers",
  "D2C Brands",
  "Warehouses",
];

export default function Home() {
  return (
    <div className="w-full overflow-hidden bg-white text-slate-800">
      {/* TRUST BAR */}
      <div className="border-b border-slate-100 bg-slate-50">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-center gap-x-7 gap-y-2 px-4 py-2 text-[11px] font-semibold text-slate-600">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-orange-600" />
            Quality Products
          </span>

          <span className="flex items-center gap-1.5">
            <Truck size={14} className="text-orange-600" />
            Pan-India Delivery
          </span>

          <span className="flex items-center gap-1.5">
            <BadgeCheck size={14} className="text-orange-600" />
            GST Invoice
          </span>

          <span className="flex items-center gap-1.5">
            <Headphones size={14} className="text-orange-600" />
            Customer Support
          </span>
        </div>
      </div>

      {/* HERO SECTION */}

      {/* COMPACT HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-orange-200/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-4 px-5 py-5 sm:px-8 md:grid-cols-2 md:py-6 lg:px-16">
          {/* LEFT CONTENT */}
          <div className="relative z-10">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-3 py-1 text-[9px] font-extrabold tracking-wider text-orange-700 shadow-sm">
              <Package size={12} />
              PACKAGING FOR MODERN BUSINESS
            </div>

            <h1 className="max-w-xl text-3xl font-black leading-[1.12] tracking-tight text-slate-950 sm:text-4xl lg:text-[46px]">
              Pack Better.
              <br />
              Ship Smarter.
              <br />
              <span className="text-orange-600">Grow Faster.</span>
            </h1>

            <p className="mt-3 max-w-lg text-xs leading-5 text-slate-600 sm:text-sm">
              Everything your business needs to pack, protect and ship. Explore
              courier bags, boxes, bubble wrap, tapes, labels and custom printed
              packaging.
            </p>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-orange-600/20 transition hover:bg-orange-700"
              >
                <ShoppingBag size={15} />
                Shop Products
                <ArrowRight size={14} />
              </Link>

              <Link
                to="/quotation"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-xs font-extrabold text-slate-800 transition hover:border-orange-400 hover:text-orange-600"
              >
                Get Bulk Quote
              </Link>
            </div>

            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-semibold text-slate-600">
              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} className="text-emerald-600" />
                Retail & Bulk
              </span>

              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} className="text-emerald-600" />
                GST Invoices
              </span>

              <span className="flex items-center gap-1">
                <CheckCircle2 size={13} className="text-emerald-600" />
                Quality Packaging
              </span>
            </div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="relative mx-auto flex h-[220px] w-full max-w-[390px] items-center justify-center sm:h-[260px]">
            <div className="absolute h-[190px] w-[190px] rounded-full bg-orange-200/50 sm:h-[220px] sm:w-[220px]" />

            <div className="relative z-0 flex h-[175px] w-[175px] flex-col items-center justify-center rounded-[28px] border border-white bg-gradient-to-br from-orange-500 to-orange-700 text-white shadow-xl shadow-orange-900/20 sm:h-[205px] sm:w-[205px]">
              <Package size={48} strokeWidth={1.3} />

              <span className="mt-3 text-xl font-black tracking-[3px]">
                PACKMATE
              </span>

              <span className="mt-1 text-[8px] font-bold tracking-[1.5px] text-orange-100">
                PACK SMART. SHIP BETTER.
              </span>
            </div>

            <div className="absolute left-0 top-2 z-10 flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 shadow-md">
              <span className="text-xl">✉️</span>
              <div>
                <p className="text-[10px] font-extrabold text-slate-900">
                  Courier Bags
                </p>
                <p className="text-[9px] text-slate-500">Ready to ship</p>
              </div>
            </div>

            <div className="absolute right-0 top-4 z-10 flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 shadow-md">
              <span className="text-xl">📦</span>
              <div>
                <p className="text-[10px] font-extrabold text-slate-900">
                  Boxes
                </p>
                <p className="text-[9px] text-slate-500">Strong protection</p>
              </div>
            </div>

            <div className="absolute bottom-3 left-0 z-10 flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 shadow-md">
              <span className="text-xl">🫧</span>
              <div>
                <p className="text-[10px] font-extrabold text-slate-900">
                  Bubble Wrap
                </p>
                <p className="text-[9px] text-slate-500">Safe packaging</p>
              </div>
            </div>

            <div className="absolute bottom-1 right-0 z-10 flex items-center gap-2 rounded-lg border border-slate-100 bg-white px-2.5 py-2 shadow-md">
              <span className="text-xl">🏷️</span>
              <div>
                <p className="text-[10px] font-extrabold text-slate-900">
                  Labels
                </p>
                <p className="text-[9px] text-slate-500">Seller essentials</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="mx-auto max-w-[1500px]   lg:px-16">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-[10px] font-extrabold tracking-[1.7px] text-orange-600">
              SHOP BY CATEGORY
            </p>

            <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
              Find the Right Packaging
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Packaging essentials for your business.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-orange-600 hover:text-orange-700"
          >
            View All <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
          {categories.map((category) => (
            <Link
              to={`/category/${category.id}`}
              key={category.id}
              className="group flex min-h-[125px] flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-4 text-center transition hover:-translate-y-1 hover:border-orange-300 hover:bg-orange-50/50 hover:shadow-md"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-orange-50 text-3xl transition group-hover:scale-110">
                {category.icon}
              </span>

              <b className="text-xs font-extrabold text-slate-800">
                {category.name}
              </b>

              <span className="text-[10px] text-slate-400">
                {category.count}+ Products
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* BEST-SELLING PRODUCTS */}
      <section className="bg-slate-50 py-9">
        <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-16">
          <div className="mb-5 flex items-end justify-between gap-3">
            <div>
              <p className="mb-1 text-[10px] font-extrabold tracking-[1.7px] text-orange-600">
                SELLER FAVOURITES
              </p>

              <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
                Best-Selling Products
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Popular packaging choices for sellers.
              </p>
            </div>

            <Link
              to="/shop"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-orange-600 hover:text-orange-700"
            >
              Shop All <ArrowRight size={15} />
            </Link>
          </div>

          {products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {products.slice(0, 15).map((product) => (
                  <ProductCard product={product} key={product.id} />
                ))}
              </div>

              {products.length > 15 && (
                <div className="mt-6 text-center">
                  <Link
                    to="/shop"
                    className="inline-flex items-center gap-2 rounded-lg border border-orange-600 bg-white px-6 py-2.5 text-xs font-extrabold text-orange-600 transition hover:bg-orange-600 hover:text-white"
                  >
                    View All Products
                    <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-white py-12 text-center">
              <Package className="mx-auto text-slate-300" size={35} />
              <p className="mt-3 text-sm font-bold text-slate-700">
                No products available right now.
              </p>
              <Link
                to="/shop"
                className="mt-3 inline-block text-sm font-bold text-orange-600"
              >
                Explore Shop
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CUSTOMER ACCOUNT SHORTCUTS */}
      <section className="mx-auto max-w-[1500px] px-5 py-9 sm:px-8 lg:px-16">
        <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-[10px] font-extrabold tracking-[1.7px] text-orange-600">
              YOUR PACKMATE ACCOUNT
            </p>

            <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
              Everything in One Place
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Manage your orders, profile and shopping activities.
            </p>
          </div>

          <Link
            to="/account/dashboard"
            className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600 hover:text-orange-700"
          >
            My Account <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {accountLinks.map((item) => (
            <Link
              to={item.path}
              key={item.title}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-2 transition hover:border-orange-300 hover:bg-orange-50/50 hover:shadow-sm"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600 transition group-hover:bg-orange-600 group-hover:text-white">
                {item.icon}
              </span>

              <span className="min-w-0">
                <span className="block truncate text-xs font-extrabold text-slate-800">
                  {item.title}
                </span>

                <span className="mt-1 block truncate text-[10px] text-slate-500">
                  {item.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* BULK ORDER SECTION */}
      <section className="bg-slate-950 px-5 py-10 text-white sm:px-8 lg:px-16">
        <div className="mx-auto grid max-w-[1500px] grid-cols-1 items-center gap-7 lg:grid-cols-2">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1.5 text-[10px] font-extrabold tracking-[1.3px] text-orange-400">
              <Boxes size={14} />
              BUILT FOR BUSINESS
            </div>

            <h2 className="text-2xl font-black leading-tight sm:text-3xl">
              Bigger Orders.
              <span className="block text-orange-500">Better Pricing.</span>
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
              Need packaging in large quantities? Request a quotation and get
              pricing according to your business requirements.
            </p>

            <Link
              to="/quotation"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-orange-700"
            >
              Request Bulk Quotation
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {businessTypes.map((item) => (
              <div
                key={item}
                className="flex min-h-[65px] items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] p-3 transition hover:border-orange-400/50"
              >
                <Package size={17} className="shrink-0 text-orange-400" />
                <span className="text-xs font-semibold text-slate-100">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOM PACKAGING */}
      <section className="px-5 py-9 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-5 rounded-2xl bg-gradient-to-r from-orange-50 to-amber-100 p-6 sm:flex-row sm:px-10">
          <div className="flex items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-orange-600 text-white shadow-md">
              <Package size={27} />
            </div>

            <div>
              <p className="text-[10px] font-extrabold tracking-[1.5px] text-orange-700">
                CUSTOM PACKAGING
              </p>

              <h2 className="mt-1 text-lg font-black text-slate-950 sm:text-xl">
                Create Packaging for Your Brand
              </h2>

              <p className="mt-1 text-xs text-slate-600">
                Choose size, material, printing and quantity.
              </p>
            </div>
          </div>

          <Link
            to="/custom-packaging-request"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-xs font-extrabold text-white transition hover:bg-orange-700"
          >
            Start Custom Request
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* WHY PACKMATE */}
      <section className="mx-auto max-w-[1500px] px-5 pb-10 pt-1 sm:px-8 lg:px-16">
        <div className="mb-5">
          <p className="mb-1 text-[10px] font-extrabold tracking-[1.7px] text-orange-600">
            WHY CHOOSE PACKMATE
          </p>

          <h2 className="text-xl font-black text-slate-950 sm:text-2xl">
            A Better Way to Pack & Ship
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-orange-300 hover:shadow-sm"
            >
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-600">
                {item.icon}
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SUPPORT CTA */}
      <section className="px-5 pb-9 sm:px-8 lg:px-16">
        <div className="mx-auto flex max-w-[1500px] flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Need help with your order?
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Our support section is available for your questions and requests.
            </p>
          </div>

          <Link
            to="/account/support"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-bold text-white transition hover:bg-orange-600"
          >
            <Headphones size={16} />
            Contact Support
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
