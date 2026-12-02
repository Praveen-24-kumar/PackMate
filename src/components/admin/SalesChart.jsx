import { useState } from "react";
import { TrendingUp } from "lucide-react";
import React from "react";
const chartData = {
  "7 Days": [
    { day: "Mon", sales: 35, orders: 24 },
    { day: "Tue", sales: 55, orders: 32 },
    { day: "Wed", sales: 42, orders: 28 },
    { day: "Thu", sales: 70, orders: 45 },
    { day: "Fri", sales: 60, orders: 38 },
    { day: "Sat", sales: 88, orders: 55 },
    { day: "Sun", sales: 75, orders: 48 },
  ],
  "30 Days": [
    { day: "Week 1", sales: 48, orders: 35 },
    { day: "Week 2", sales: 68, orders: 46 },
    { day: "Week 3", sales: 55, orders: 41 },
    { day: "Week 4", sales: 90, orders: 67 },
  ],
  "12 Months": [
    { day: "Jan", sales: 38, orders: 28 },
    { day: "Feb", sales: 48, orders: 35 },
    { day: "Mar", sales: 58, orders: 42 },
    { day: "Apr", sales: 50, orders: 38 },
    { day: "May", sales: 70, orders: 53 },
    { day: "Jun", sales: 62, orders: 47 },
    { day: "Jul", sales: 78, orders: 58 },
    { day: "Aug", sales: 68, orders: 50 },
    { day: "Sep", sales: 84, orders: 63 },
    { day: "Oct", sales: 74, orders: 56 },
    { day: "Nov", sales: 95, orders: 72 },
    { day: "Dec", sales: 86, orders: 65 },
  ],
};

export default function SalesChart() {
  const [period, setPeriod] = useState("7 Days");
  const data = chartData[period];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-extrabold text-slate-900">Sales Overview</h2>
            <TrendingUp size={17} className="text-teal-700" />
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Track your store performance
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 outline-none focus:border-teal-600"
        >
          {Object.keys(chartData).map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-slate-400">Total sales</p>
          <h3 className="mt-1 text-3xl font-black text-slate-900">
            ₹8,42,650
          </h3>
        </div>

        <div className="flex gap-4 text-[11px] font-semibold text-slate-500">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-700" />
            Sales
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
            Orders
          </span>
        </div>
      </div>

      <div className="mt-7 flex h-56 items-end justify-between gap-2 border-b border-l border-slate-100 px-2 pb-2 pt-4">
        {data.map((item) => (
          <div
            key={item.day}
            className="flex h-full flex-1 flex-col items-center justify-end gap-2"
          >
            <div className="flex h-full w-full items-end justify-center gap-1">
              <div
                title={`Sales: ${item.sales}`}
                className="w-[38%] max-w-7 rounded-t-md bg-teal-700 transition-all duration-300 hover:bg-teal-500"
                style={{ height: `${item.sales}%` }}
              />
              <div
                title={`Orders: ${item.orders}`}
                className="w-[38%] max-w-7 rounded-t-md bg-orange-400 transition-all duration-300 hover:bg-orange-300"
                style={{ height: `${item.orders}%` }}
              />
            </div>
            <span className="whitespace-nowrap text-[9px] font-semibold text-slate-400 sm:text-[11px]">
              {item.day}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-teal-50 p-3">
          <p className="text-[10px] font-semibold text-teal-700">
            Sales growth
          </p>
          <p className="mt-1 text-lg font-black text-teal-900">+18.6%</p>
        </div>
        <div className="rounded-xl bg-orange-50 p-3">
          <p className="text-[10px] font-semibold text-orange-700">
            Orders growth
          </p>
          <p className="mt-1 text-lg font-black text-orange-900">+12.4%</p>
        </div>
      </div>
    </section>
  );
}