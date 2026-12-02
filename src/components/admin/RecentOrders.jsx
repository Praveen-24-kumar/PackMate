import { ArrowUpRight, Eye } from "lucide-react";
import React from "react";
const orders = [
  {
    id: "#PKG-1001",
    customer: "Rahul Enterprises",
    type: "Wholesale",
    amount: "₹24,500",
    status: "Processing",
    date: "24 Nov 2026",
  },
  {
    id: "#PKG-1002",
    customer: "Aarav Fashion",
    type: "Normal",
    amount: "₹3,250",
    status: "Delivered",
    date: "24 Nov 2026",
  },
  {
    id: "#PKG-1003",
    customer: "Mehta Traders",
    type: "Bulk",
    amount: "₹48,900",
    status: "Pending",
    date: "23 Nov 2026",
  },
  {
    id: "#PKG-1004",
    customer: "StyleKart Store",
    type: "Custom",
    amount: "₹18,750",
    status: "Processing",
    date: "23 Nov 2026",
  },
  {
    id: "#PKG-1005",
    customer: "Kumar Packaging",
    type: "Wholesale",
    amount: "₹36,200",
    status: "Delivered",
    date: "22 Nov 2026",
  },
];

const statusStyles = {
  Delivered: "bg-emerald-50 text-emerald-700",
  Pending: "bg-amber-50 text-amber-700",
  Processing: "bg-blue-50 text-blue-700",
};

export default function RecentOrders() {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <h2 className="font-extrabold text-slate-900">Recent Orders</h2>
          <p className="mt-1 text-xs text-slate-400">
            Latest customer purchases
          </p>
        </div>

        <button className="flex items-center gap-1 text-xs font-bold text-teal-700 hover:text-teal-900">
          View all <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left">
          <thead>
            <tr className="border-y border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-400">
              <th className="px-5 py-3 font-bold">Order ID</th>
              <th className="px-5 py-3 font-bold">Customer</th>
              <th className="px-5 py-3 font-bold">Order type</th>
              <th className="px-5 py-3 font-bold">Amount</th>
              <th className="px-5 py-3 font-bold">Status</th>
              <th className="px-5 py-3 font-bold">Date</th>
              <th className="px-5 py-3 font-bold">Action</th>
            </tr>
          </thead>

          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
              >
                <td className="px-5 py-4 text-xs font-extrabold text-teal-700">
                  {order.id}
                </td>
                <td className="px-5 py-4 text-xs font-semibold text-slate-700">
                  {order.customer}
                </td>
                <td className="px-5 py-4 text-xs text-slate-500">
                  {order.type}
                </td>
                <td className="px-5 py-4 text-xs font-bold text-slate-800">
                  {order.amount}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      statusStyles[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-5 py-4 text-[11px] text-slate-500">
                  {order.date}
                </td>
                <td className="px-5 py-4">
                  <button
                    title="View order"
                    className="rounded-lg p-2 text-slate-400 hover:bg-teal-50 hover:text-teal-700"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}