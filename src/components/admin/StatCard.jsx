import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import React from "react";
export default function StatCard({
  title,
  value,
  change,
  positive = true,
  icon: Icon,
  iconColor = "teal",
  subtitle = "Compared to last month",
}) {
  const colors = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-700",
    orange: "bg-orange-50 text-orange-700",
    purple: "bg-purple-50 text-purple-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-900/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500">{title}</p>
          <h3 className="mt-3 text-2xl font-black tracking-tight text-slate-900">
            {value}
          </h3>
        </div>

        <div className={`grid h-11 w-11 place-items-center rounded-xl ${colors[iconColor]}`}>
          {Icon && <Icon size={21} />}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold ${
            positive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-red-50 text-red-600"
          }`}
        >
          {positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
          {change}
        </span>

        <span className="text-[10px] text-slate-400">{subtitle}</span>
      </div>
    </div>
  );
}