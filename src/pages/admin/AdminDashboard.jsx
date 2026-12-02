import React from "react";
import {
  IndianRupee,
  ShoppingBag,
  ShoppingCart,
  Users,
  Clock3,
  CheckCircle2,
  Package,
  AlertTriangle,
  FileText,
  Palette,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

import StatCard from "../../components/admin/StatCard.jsx";
import SalesChart from "../../components/admin/SalesChart.jsx";
import RecentOrders from "../../components/admin/RecentOrders.jsx";

const stats = [
  {
    title: "Total Revenue",
    value: "₹12,84,650",
    change: "+18.6%",
    icon: IndianRupee,
    iconColor: "teal",
  },
  {
    title: "Total Orders",
    value: "1,284",
    change: "+12.4%",
    icon: ShoppingCart,
    iconColor: "blue",
  },
  {
    title: "Total Customers",
    value: "856",
    change: "+8.2%",
    icon: Users,
    iconColor: "purple",
  },
  {
    title: "Total Products",
    value: "342",
    change: "+5.3%",
    icon: Package,
    iconColor: "orange",
  },
  {
    title: "Pending Orders",
    value: "48",
    change: "Needs attention",
    positive: false,
    icon: Clock3,
    iconColor: "orange",
  },
  {
    title: "Delivered Orders",
    value: "986",
    change: "+15.8%",
    icon: CheckCircle2,
    iconColor: "teal",
  },
  {
    title: "Bulk Orders",
    value: "124",
    change: "+10.5%",
    icon: ShoppingBag,
    iconColor: "blue",
  },
  {
    title: "Low Stock Products",
    value: "18",
    change: "Restock required",
    positive: false,
    icon: AlertTriangle,
    iconColor: "red",
  },
];

const quickStats = [
  {
    title: "Quotation Requests",
    value: "32",
    icon: FileText,
    color: "text-blue-700",
    bg: "bg-blue-50",
  },
  {
    title: "Custom Packaging",
    value: "16",
    icon: Palette,
    color: "text-purple-700",
    bg: "bg-purple-50",
  },
  {
    title: "Today's Orders",
    value: "27",
    icon: ShoppingCart,
    color: "text-teal-700",
    bg: "bg-teal-50",
  },
];

const lowStockProducts = [
  { name: "10x12 Courier Bags", sku: "CB-1012", stock: 12, unit: "packs" },
  { name: "Bubble Wrap Roll", sku: "BW-001", stock: 8, unit: "rolls" },
  { name: "BOPP Transparent Tape", sku: "TP-002", stock: 15, unit: "boxes" },
  { name: "Thermal Shipping Labels", sku: "TL-100", stock: 5, unit: "packs" },
];

const topProducts = [
  { name: "Courier Bags", sold: 1240, percent: 90 },
  { name: "Bubble Wrap", sold: 980, percent: 72 },
  { name: "Packaging Tape", sold: 760, percent: 56 },
  { name: "Corrugated Boxes", sold: 540, percent: 40 },
];

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-[1600px] ">
      {/* Page heading */}
      {/* <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold text-slate-400">
            Tuesday, November 24, 2026
          </p>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Welcome back! Here's what's happening with your packaging store.
          </p>
        </div>

        <button className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600 shadow-sm hover:border-teal-300">
          <CalendarDays size={17} />
          Last 30 Days
        </button>
      </div> */}

      {/* Main statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      {/* Charts */}
      <div className="grid gap-5 xl:grid-cols-[1.7fr_1fr]">
        <SalesChart />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900">
                Business Summary
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Key business activities
              </p>
            </div>
            <ArrowUpRight size={19} className="text-teal-700" />
          </div>

          <div className="mt-6 space-y-4">
            {quickStats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="flex items-center justify-between rounded-xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`grid h-11 w-11 place-items-center rounded-xl ${item.bg} ${item.color}`}
                    >
                      <Icon size={21} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        Current period
                      </p>
                    </div>
                  </div>

                  <p className="text-xl font-black text-slate-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl bg-teal-50 p-4">
            <p className="text-xs font-bold text-teal-900">
              Business performance
            </p>
            <p className="mt-1 text-xs leading-5 text-teal-700">
              Monitor orders, wholesale enquiries and custom packaging
              requests from this dashboard.
            </p>
          </div>
        </section>
      </div>

      {/* Recent orders */}
      <RecentOrders />

      {/* Top products and stock */}
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900">
                Top Selling Products
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Best performing packaging categories
              </p>
            </div>
            <button className="text-xs font-bold text-teal-700">
              View report
            </button>
          </div>

          <div className="mt-6 space-y-6">
            {topProducts.map((product, index) => (
              <div key={product.name}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-xs font-black text-slate-500">
                      0{index + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-700">
                      {product.name}
                    </span>
                  </div>

                  <span className="text-xs font-bold text-slate-700">
                    {product.sold.toLocaleString("en-IN")} sold
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-700"
                    style={{ width: `${product.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-extrabold text-slate-900">
                Low Stock Alerts
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Products that need restocking
              </p>
            </div>

            <span className="rounded-full bg-red-50 px-3 py-1.5 text-[10px] font-bold text-red-600">
              18 products
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {lowStockProducts.map((product) => (
              <div
                key={product.sku}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-orange-50 text-orange-700">
                    <Package size={19} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-800">
                      {product.name}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">
                      SKU: {product.sku}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-black text-red-600">
                    {product.stock}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {product.unit}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <button className="mt-5 w-full rounded-xl border border-slate-200 py-3 text-xs font-bold text-slate-600 transition hover:border-teal-300 hover:text-teal-700">
            Manage Inventory
          </button>
        </section>
      </div>
    </div>
  );
}