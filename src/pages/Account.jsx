
import React from "react";
import { Link } from "react-router-dom";

import {
  Package,
  Heart,
  MapPin,
  Building2,
  Sparkles,
  FileText,
  ArrowRight,
  UserRound,
} from "lucide-react";

const accountItems = [
  {
    title: "My Orders",
    description: "View your orders, order history and tracking details.",
    icon: Package,
    link: "/orders",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "Wishlist",
    description: "Manage your saved packaging products.",
    icon: Heart,
    link: "/wishlist",
    color: "bg-rose-50 text-rose-600",
  },
  {
    title: "Addresses",
    description: "Manage your delivery addresses at checkout.",
    icon: MapPin,
    link: "/checkout",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Bulk Orders",
    description: "Request wholesale pricing for large quantities.",
    icon: Building2,
    link: "/bulk-order",
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Custom Packaging",
    description: "Explore logo printing and customized packaging.",
    icon: Sparkles,
    link: "/custom-packaging",
    color: "bg-purple-50 text-purple-600",
  },
  {
    title: "Quotations",
    description: "Request quotations for your business requirements.",
    icon: FileText,
    link: "/quotation",
    color: "bg-cyan-50 text-cyan-600",
  },
];

export default function Account() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-8 lg:px-16">

      <div className="mx-auto max-w-7xl">

        {/* PAGE HEADER */}
        <div className="mb-10">

          <div className="mb-3 flex items-center gap-2 text-xs font-extrabold tracking-[2px] text-orange-600">
            <UserRound size={16} />
            MY ACCOUNT
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
                Account Center
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
                Manage your orders, saved products, business requirements and
                packaging services from one place.
              </p>
            </div>

            <div className="rounded-xl border border-orange-100 bg-orange-50 px-5 py-3 text-sm font-semibold text-orange-700">
              Welcome to PackMate!
            </div>

          </div>
        </div>

        {/* ACCOUNT CARDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {accountItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                to={item.link}
                key={item.title}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl"
              >

                <div className="mb-6 flex items-center justify-between">

                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${item.color}`}>
                    <Icon size={27} />
                  </div>

                  <ArrowRight
                    size={20}
                    className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-orange-600"
                  />

                </div>

                <h2 className="text-lg font-extrabold text-slate-900 transition group-hover:text-orange-600">
                  {item.title}
                </h2>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <div className="mt-5 border-t border-slate-100 pt-4 text-xs font-bold text-orange-600">
                  Explore {item.title}
                </div>

              </Link>
            );
          })}

        </div>

        {/* BOTTOM SUPPORT BANNER */}
        <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl bg-slate-900 p-7 text-white sm:flex-row sm:items-center sm:p-9">

          <div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              Need help with your packaging order?
            </h2>

            <p className="mt-2 text-sm text-slate-300">
              Our team can help with bulk pricing and custom packaging.
            </p>
          </div>

          <Link
            to="/quotation"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-bold text-white transition hover:bg-orange-700"
          >
            Contact for Quote
            <ArrowRight size={18} />
          </Link>

        </div>

      </div>
    </div>
  );
}
