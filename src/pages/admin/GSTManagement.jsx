
import React, { useEffect, useMemo, useState } from "react";
import {
  Search, Plus, Edit, Trash2, Download, X, ReceiptIndianRupee,
  Percent, IndianRupee, Calculator, Filter, ChevronLeft,
  ChevronRight, Eye, AlertCircle, CheckCircle2, FileText,
} from "lucide-react";

const STORAGE_KEY = "packmate_gst_slabs";
const ITEMS_PER_PAGE = 8;

const initialSlabs = [
  { id: 1, name: "GST 0%", rate: 0, type: "Exempt", description: "GST exempt products", status: "Active" },
  { id: 2, name: "GST 5%", rate: 5, type: "Regular", description: "Essential goods", status: "Active" },
  { id: 3, name: "GST 12%", rate: 12, type: "Regular", description: "Standard goods", status: "Active" },
  { id: 4, name: "GST 18%", rate: 18, type: "Regular", description: "General goods and services", status: "Active" },
  { id: 5, name: "GST 28%", rate: 28, type: "Regular", description: "Luxury and specified goods", status: "Active" },
];

const readSlabs = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : initialSlabs;
  } catch {
    return initialSlabs;
  }
};

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const inputClass =
  "w-full rounded-lg border border-[#dce1e8] bg-white px-3 py-2 text-[12px] text-gray-700 outline-none focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100";

function Badge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Inactive: "bg-gray-100 text-gray-600 border-gray-200",
    Exempt: "bg-blue-50 text-blue-700 border-blue-200",
    Regular: "bg-purple-50 text-purple-700 border-purple-200",
  };
  return (
    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status] || styles.Active}`}>
      {status}
    </span>
  );
}

function StatCard({ title, value, icon: Icon, color, note }) {
  return (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[12px] font-medium text-gray-500">{title}</p>
          <h3 className="mt-1 text-[22px] font-bold text-gray-800">{value}</h3>
          <p className="mt-1 text-[10px] text-gray-400">{note}</p>
        </div>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon size={19} />
        </div>
      </div>
    </div>
  );
}

function Modal({ title, subtitle, onClose, children, width = "max-w-lg" }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-3 backdrop-blur-[2px]">
      <div className={`max-h-[92vh] w-full ${width} overflow-hidden rounded-xl bg-white shadow-2xl`}>
        <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4">
          <div>
            <h2 className="text-[16px] font-bold text-gray-800">{title}</h2>
            {subtitle && <p className="mt-1 text-[11px] text-gray-500">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100">
            <X size={18} />
          </button>
        </div>
        <div className="max-h-[calc(92vh-70px)] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">{label}</label>
      {children}
    </div>
  );
}

export default function GSTManagement() {
  const [slabs, setSlabs] = useState(readSlabs);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const [modal, setModal] = useState("");
  const [selected, setSelected] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    rate: "",
    type: "Regular",
    description: "",
    status: "Active",
  });
  const [errors, setErrors] = useState({});

  // Tax calculator state
  const [taxableAmount, setTaxableAmount] = useState("1000");
  const [calculatorRate, setCalculatorRate] = useState("18");
  const [taxMode, setTaxMode] = useState("intra");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slabs));
  }, [slabs]);

  const stats = useMemo(() => ({
    total: slabs.length,
    active: slabs.filter((s) => s.status === "Active").length,
    inactive: slabs.filter((s) => s.status === "Inactive").length,
    average: slabs.length
      ? (slabs.reduce((sum, s) => sum + Number(s.rate), 0) / slabs.length).toFixed(1)
      : "0",
  }), [slabs]);

  const filtered = useMemo(() => slabs.filter((s) => {
    const term = search.toLowerCase();
    const matchesSearch =
      !term ||
      s.name.toLowerCase().includes(term) ||
      s.description.toLowerCase().includes(term) ||
      String(s.rate).includes(term);

    return matchesSearch &&
      (statusFilter === "All" || s.status === statusFilter);
  }), [slabs, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const rows = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const openAdd = () => {
    setSelected(null);
    setErrors({});
    setForm({
      name: "",
      rate: "",
      type: "Regular",
      description: "",
      status: "Active",
    });
    setModal("add");
  };

  const openEdit = (slab) => {
    setSelected(slab);
    setErrors({});
    setForm({
      name: slab.name,
      rate: String(slab.rate),
      type: slab.type,
      description: slab.description,
      status: slab.status,
    });
    setModal("edit");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = "Enter GST slab name";
    if (form.rate === "" || Number(form.rate) < 0 || Number(form.rate) > 100) {
      nextErrors.rate = "Enter a GST rate between 0 and 100";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    if (modal === "add") {
      setSlabs((prev) => [
        ...prev,
        { ...form, id: Date.now(), rate: Number(form.rate) },
      ]);
    } else {
      setSlabs((prev) =>
        prev.map((s) =>
          s.id === selected.id
            ? { ...s, ...form, rate: Number(form.rate) }
            : s
        )
      );
    }

    setModal("");
  };

  const toggleStatus = (id) => {
    setSlabs((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: s.status === "Active" ? "Inactive" : "Active" }
          : s
      )
    );
  };

  const deleteSlab = () => {
    setSlabs((prev) => prev.filter((s) => s.id !== deleteId));
    setDeleteId(null);
    setModal("");
  };

  const tax = useMemo(() => {
    const amount = Math.max(0, Number(taxableAmount) || 0);
    const rate = Math.max(0, Number(calculatorRate) || 0);
    const totalTax = amount * rate / 100;

    return {
      amount,
      totalTax,
      cgst: taxMode === "intra" ? totalTax / 2 : 0,
      sgst: taxMode === "intra" ? totalTax / 2 : 0,
      igst: taxMode === "inter" ? totalTax : 0,
      total: amount + totalTax,
    };
  }, [taxableAmount, calculatorRate, taxMode]);

  const exportCSV = () => {
    const headers = ["GST Slab", "GST Rate", "Type", "Description", "Status"];
    const data = filtered.map((s) => [
      s.name, s.rate, s.type, s.description, s.status,
    ]);

    const csv = [headers, ...data]
      .map((row) =>
        row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "packmate-gst-slabs.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fb]">
      {/* HEADER */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100 text-[#F0783C]">
            <ReceiptIndianRupee size={19} />
          </div>
          <div>
            <h1 className="text-[21px] font-bold text-gray-800">GST & Tax Management</h1>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Manage GST slabs and calculate tax for orders
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 rounded-lg border border-[#dce1e8] bg-white px-3 py-2 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2 text-[11px] font-semibold text-white hover:bg-[#e66a2e]"
          >
            <Plus size={15} /> Add GST Slab
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total GST Slabs" value={stats.total} icon={FileText} color="bg-orange-100 text-orange-600" note="Configured tax slabs" />
        <StatCard title="Active Slabs" value={stats.active} icon={CheckCircle2} color="bg-emerald-100 text-emerald-600" note="Available for use" />
        <StatCard title="Inactive Slabs" value={stats.inactive} icon={AlertCircle} color="bg-red-100 text-red-600" note="Currently disabled" />
        <StatCard title="Average GST Rate" value={`${stats.average}%`} icon={Percent} color="bg-purple-100 text-purple-600" note="Across configured slabs" />
      </div>

      {/* TAX CALCULATOR */}
      <div className="mb-5 rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-[#F0783C]">
            <Calculator size={16} />
          </div>
          <div>
            <h3 className="text-[13px] font-bold text-gray-800">GST Calculator</h3>
            <p className="text-[10px] text-gray-400">Preview tax calculation for an amount</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Field label="Taxable Amount (₹)">
              <input
                type="number"
                min="0"
                value={taxableAmount}
                onChange={(e) => setTaxableAmount(e.target.value)}
                className={inputClass}
              />
            </Field>
            <Field label="GST Rate">
              <select
                value={calculatorRate}
                onChange={(e) => setCalculatorRate(e.target.value)}
                className={inputClass}
              >
                {slabs.filter((s) => s.status === "Active").map((s) => (
                  <option key={s.id} value={s.rate}>{s.rate}%</option>
                ))}
                {!slabs.some((s) => s.status === "Active") && <option value="0">No active slab</option>}
              </select>
            </Field>
            <Field label="Transaction Type">
              <select value={taxMode} onChange={(e) => setTaxMode(e.target.value)} className={inputClass}>
                <option value="intra">Within State</option>
                <option value="inter">Outside State</option>
              </select>
            </Field>
          </div>

          <div className="rounded-xl bg-[#fff7f2] p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <p className="text-[10px] text-gray-500">Taxable Value</p>
                <p className="mt-1 text-[14px] font-bold text-gray-800">{money(tax.amount)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">Total GST</p>
                <p className="mt-1 text-[14px] font-bold text-[#F0783C]">{money(tax.totalTax)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">CGST</p>
                <p className="mt-1 text-[13px] font-semibold text-gray-700">{money(tax.cgst)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">SGST</p>
                <p className="mt-1 text-[13px] font-semibold text-gray-700">{money(tax.sgst)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">IGST</p>
                <p className="mt-1 text-[13px] font-semibold text-gray-700">{money(tax.igst)}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500">Final Amount</p>
                <p className="mt-1 text-[17px] font-bold text-gray-900">{money(tax.total)}</p>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-3 text-[10px] text-gray-400">
          Calculator preview only. Actual tax treatment should be verified against applicable GST rules.
        </p>
      </div>

      {/* GST SLAB TABLE */}
      <div className="overflow-hidden rounded-xl border border-[#e5e9f0] bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-[13px] font-bold text-gray-800">GST Slab List</h3>
            <p className="mt-0.5 text-[10px] text-gray-400">Create and manage tax rates</p>
          </div>
          <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-[10px] font-semibold text-[#F0783C]">
            {filtered.length} Slabs
          </span>
        </div>

        <div className="flex flex-col gap-2 border-b border-gray-100 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search GST slab..."
              className={`${inputClass} pl-9`}
            />
          </div>
          <div className="relative sm:w-44">
            <Filter size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} pl-8`}>
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="bg-[#edf0f3] text-[10px] font-bold uppercase tracking-wide text-gray-600">
                <th className="border border-[#dce1e8] px-4 py-3">GST Slab</th>
                <th className="border border-[#dce1e8] px-4 py-3">GST Rate</th>
                <th className="border border-[#dce1e8] px-4 py-3">Tax Type</th>
                <th className="border border-[#dce1e8] px-4 py-3">Description</th>
                <th className="border border-[#dce1e8] px-4 py-3">Status</th>
                <th className="border border-[#dce1e8] px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? rows.map((slab) => (
                <tr key={slab.id} className="text-[11px] text-gray-600 hover:bg-[#f7f9fc]">
                  <td className="border border-[#e5e9f0] px-4 py-3">
                    <p className="font-bold text-gray-800">{slab.name}</p>
                  </td>
                  <td className="border border-[#e5e9f0] px-4 py-3">
                    <span className="rounded-md bg-orange-50 px-2.5 py-1 font-bold text-[#F0783C]">{slab.rate}%</span>
                  </td>
                  <td className="border border-[#e5e9f0] px-4 py-3"><Badge status={slab.type} /></td>
                  <td className="border border-[#e5e9f0] px-4 py-3">{slab.description || "-"}</td>
                  <td className="border border-[#e5e9f0] px-4 py-3">
                    <button onClick={() => toggleStatus(slab.id)} title="Toggle status">
                      <Badge status={slab.status} />
                    </button>
                  </td>
                  <td className="border border-[#e5e9f0] px-4 py-3">
                    <div className="flex items-center justify-center gap-1.5">
                      <button onClick={() => openEdit(slab)} title="Edit" className="flex h-7 w-7 items-center justify-center rounded-md bg-orange-50 text-orange-600 hover:bg-orange-100">
                        <Edit size={13} />
                      </button>
                      <button onClick={() => { setDeleteId(slab.id); setModal("delete"); }} title="Delete" className="flex h-7 w-7 items-center justify-center rounded-md bg-red-50 text-red-600 hover:bg-red-100">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center">
                    <ReceiptIndianRupee size={25} className="mx-auto text-gray-300" />
                    <p className="mt-2 text-[13px] font-bold text-gray-700">No GST Slabs Found</p>
                    <p className="mt-1 text-[11px] text-gray-400">Try changing your search or filters.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-4 py-3 sm:flex-row sm:items-center">
          <p className="text-[10px] text-gray-500">
            Showing <b>{filtered.length ? (currentPage - 1) * ITEMS_PER_PAGE + 1 : 0} - {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)}</b> of <b>{filtered.length}</b> entries
          </p>
          <div className="flex items-center gap-1">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 disabled:opacity-40">
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} onClick={() => setCurrentPage(page)} className={`h-7 min-w-7 rounded-md px-2 text-[10px] font-semibold ${currentPage === page ? "bg-[#F0783C] text-white" : "border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
                {page}
              </button>
            ))}
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-500 disabled:opacity-40">
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {(modal === "add" || modal === "edit") && (
        <Modal
          title={modal === "add" ? "Add GST Slab" : "Edit GST Slab"}
          subtitle="Enter GST rate and slab details"
          onClose={() => setModal("")}
        >
          <form onSubmit={handleSubmit} className="space-y-3">
            <Field label="GST Slab Name">
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. GST 18%" className={inputClass} />
              {errors.name && <p className="mt-1 text-[10px] text-red-500">{errors.name}</p>}
            </Field>

            <Field label="GST Rate (%)">
              <input type="number" min="0" max="100" step="0.01" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} placeholder="Enter GST rate" className={inputClass} />
              {errors.rate && <p className="mt-1 text-[10px] text-red-500">{errors.rate}</p>}
            </Field>

            <Field label="Tax Type">
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={inputClass}>
                <option value="Regular">Regular</option>
                <option value="Exempt">Exempt</option>
              </select>
            </Field>

            <Field label="Description">
              <textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Enter slab description" className={inputClass} />
            </Field>

            <Field label="Status">
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className={inputClass}>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </Field>

            <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
              <button type="button" onClick={() => setModal("")} className="rounded-lg border border-gray-200 px-4 py-2 text-[11px] font-semibold text-gray-600">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#F0783C] px-5 py-2 text-[11px] font-semibold text-white hover:bg-[#e66a2e]">
                {modal === "add" ? "Save GST Slab" : "Update GST Slab"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE MODAL */}
      {modal === "delete" && (
        <Modal title="Delete GST Slab" subtitle="This action cannot be undone." onClose={() => setModal("")}>
          <div className="py-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
              <AlertCircle size={24} />
            </div>
            <h3 className="mt-3 text-[14px] font-bold text-gray-800">Are you sure?</h3>
            <p className="mt-2 text-[11px] text-gray-500">Do you really want to delete this GST slab?</p>
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <button onClick={() => setModal("")} className="rounded-lg border border-gray-200 px-5 py-2 text-[11px] font-semibold text-gray-600">Cancel</button>
            <button onClick={deleteSlab} className="rounded-lg bg-red-500 px-5 py-2 text-[11px] font-semibold text-white hover:bg-red-600">Delete Slab</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
