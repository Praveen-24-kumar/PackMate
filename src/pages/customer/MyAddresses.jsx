
import React, { useEffect, useState } from "react";
import {
  MapPin,
  Plus,
  Home,
  BriefcaseBusiness,
  MapPinned,
  Pencil,
  Trash2,
  Star,
  X,
  Save,
  Phone,
  UserRound,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";

const STORAGE_KEY = "packmate_addresses";

const emptyAddress = {
  id: "",
  type: "Home",
  name: "",
  phone: "",
  pincode: "",
  address: "",
  landmark: "",
  city: "",
  state: "",
  country: "India",
  isDefault: false,
};

const readAddresses = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const typeIcon = {
  Home,
  Office: BriefcaseBusiness,
  Other: MapPinned,
};

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-xs text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100";

const Field = ({ label, children, required = false }) => (
  <div>
    <label className="mb-1.5 block text-xs font-semibold text-gray-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </label>
    {children}
  </div>
);

export default function MyAddresses() {
  const [addresses, setAddresses] = useState(readAddresses);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyAddress);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  useEffect(() => {
    const latest = readAddresses();
    setAddresses(latest);
  }, []);

  const persistAddresses = (updated) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setAddresses(updated);
  };

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyAddress,
      id: `ADDR-${Date.now()}`,
      isDefault: addresses.length === 0,
    });
    setMessage("");
    setShowModal(true);
  };

  const openEditModal = (address) => {
    setEditingId(address.id);
    setForm({
      ...emptyAddress,
      ...address,
    });
    setMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
    setForm(emptyAddress);
    setMessage("");
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setMessageType("error");
      setMessage("Please enter the receiver's name.");
      return;
    }

    if (!/^[0-9+\-\s()]{7,15}$/.test(form.phone.trim())) {
      setMessageType("error");
      setMessage("Please enter a valid mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(form.pincode.trim())) {
      setMessageType("error");
      setMessage("Please enter a valid 6-digit PIN code.");
      return;
    }

    if (!form.address.trim()) {
      setMessageType("error");
      setMessage("Please enter your complete address.");
      return;
    }

    if (!form.city.trim() || !form.state.trim()) {
      setMessageType("error");
      setMessage("Please enter your city and state.");
      return;
    }

    setSaving(true);

    try {
      let updated;

      const addressToSave = {
        ...form,
        id: form.id || `ADDR-${Date.now()}`,
        name: form.name.trim(),
        phone: form.phone.trim(),
        pincode: form.pincode.trim(),
        address: form.address.trim(),
        landmark: form.landmark.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        country: form.country.trim() || "India",
      };

      if (addressToSave.isDefault) {
        updated = addresses.map((item) => ({
          ...item,
          isDefault: false,
        }));
      } else {
        updated = [...addresses];
      }

      if (editingId) {
        updated = updated.map((item) =>
          item.id === editingId
            ? addressToSave
            : item
        );
      } else {
        updated = [...updated, addressToSave];
      }

      // Ensure there is always a default address.
      if (updated.length > 0 && !updated.some((item) => item.isDefault)) {
        updated[0] = {
          ...updated[0],
          isDefault: true,
        };
      }

      persistAddresses(updated);
      closeModal();
    } catch (error) {
      console.error("Address save error:", error);
      setMessageType("error");
      setMessage("Unable to save address. Browser storage may be full.");
    } finally {
      setSaving(false);
    }
  };

  const setDefaultAddress = (id) => {
    const updated = addresses.map((item) => ({
      ...item,
      isDefault: item.id === id,
    }));

    try {
      persistAddresses(updated);
    } catch (error) {
      console.error(error);
      setMessageType("error");
      setMessage("Unable to update default address.");
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;

    let updated = addresses.filter(
      (item) => item.id !== deleteId
    );

    if (updated.length > 0 && !updated.some((item) => item.isDefault)) {
      updated[0] = {
        ...updated[0],
        isDefault: true,
      };
    }

    try {
      persistAddresses(updated);
      setDeleteId(null);
    } catch (error) {
      console.error(error);
      setMessageType("error");
      setMessage("Unable to delete this address.");
    }
  };

  const defaultCount = addresses.filter(
    (item) => item.isDefault
  ).length;

  return (
    <div className="min-h-screen bg-[#f6f7fb] px-3 py-5 sm:px-5 lg:px-7">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              My Addresses
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              Manage your delivery addresses for faster checkout.
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#e5672c]"
          >
            <Plus size={16} />
            Add New Address
          </button>
        </div>

        {/* SUMMARY */}
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-50 text-[#F0783C]">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-[11px] text-gray-500">
                Saved Addresses
              </p>
              <p className="text-lg font-bold text-gray-900">
                {addresses.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-600">
              <ShieldCheck size={20} />
            </div>
            <div>
              <p className="text-[11px] text-gray-500">
                Default Address
              </p>
              <p className="text-lg font-bold text-gray-900">
                {defaultCount > 0 ? "Set" : "Not Set"}
              </p>
            </div>
          </div>
        </div>

        {/* ADDRESS LIST */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Saved Delivery Addresses
            </h2>
            <p className="mt-1 text-[10px] text-gray-500">
              Select a default address for your future orders.
            </p>
          </div>
          <span className="text-[11px] font-semibold text-gray-500">
            {addresses.length} address(es)
          </span>
        </div>

        {addresses.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-[#F0783C]">
              <MapPin size={28} />
            </div>
            <h3 className="mt-4 text-sm font-bold text-gray-900">
              No Saved Addresses
            </h3>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-gray-500">
              Add your home, office or another delivery address to make
              checkout easier.
            </p>
            <button
              onClick={openAddModal}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#e5672c]"
            >
              <Plus size={15} />
              Add Your First Address
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((item) => {
              const Icon = typeIcon[item.type] || MapPinned;

              return (
                <div
                  key={item.id}
                  className={`rounded-xl border bg-white p-4 shadow-sm transition ${
                    item.isDefault
                      ? "border-orange-300 ring-1 ring-orange-100"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                          item.isDefault
                            ? "bg-orange-50 text-[#F0783C]"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        <Icon size={18} />
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-xs font-bold text-gray-900">
                            {item.type}
                          </h3>
                          {item.isDefault && (
                            <span className="flex items-center gap-1 rounded-full bg-orange-50 px-2 py-1 text-[9px] font-bold text-[#E66A30]">
                              <Star size={10} fill="currentColor" />
                              DEFAULT
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10px] text-gray-500">
                          {item.name}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => openEditModal(item)}
                        title="Edit address"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#E66A30] hover:bg-orange-100"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => setDeleteId(item.id)}
                        title="Delete address"
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 hover:bg-red-100"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-gray-100 pt-3">
                    <div className="flex items-start gap-2">
                      <MapPin
                        size={14}
                        className="mt-0.5 shrink-0 text-gray-400"
                      />
                      <p className="text-xs leading-5 text-gray-600">
                        {item.address}
                        {item.landmark && `, ${item.landmark}`}
                        <br />
                        {item.city}, {item.state} - {item.pincode}
                        <br />
                        {item.country}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
                      <Phone size={13} className="text-gray-400" />
                      {item.phone}
                    </div>
                  </div>

                  {!item.isDefault && (
                    <button
                      onClick={() => setDefaultAddress(item.id)}
                      className="mt-4 w-full rounded-lg border border-orange-200 bg-orange-50 py-2.5 text-[11px] font-semibold text-[#E66A30] transition hover:bg-orange-100"
                    >
                      Set as Default Address
                    </button>
                  )}

                  {item.isDefault && (
                    <div className="mt-4 flex items-center justify-center gap-1.5 rounded-lg bg-green-50 py-2.5 text-[11px] font-semibold text-green-700">
                      <CheckCircle2 size={14} />
                      This is your default address
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ADDRESS MODAL */}
        {showModal && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
                <div>
                  <h2 className="text-sm font-bold text-gray-900">
                    {editingId ? "Edit Address" : "Add New Address"}
                  </h2>
                  <p className="mt-1 text-[10px] text-gray-500">
                    Enter your complete delivery details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
                >
                  <X size={17} />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-5">
                {message && (
                  <div
                    className={`mb-4 flex items-center gap-2 rounded-lg border p-3 text-xs ${
                      messageType === "error"
                        ? "border-red-200 bg-red-50 text-red-600"
                        : "border-green-200 bg-green-50 text-green-700"
                    }`}
                  >
                    <AlertCircle size={15} />
                    {message}
                  </div>
                )}

                {/* ADDRESS TYPE */}
                <div className="mb-5">
                  <label className="mb-2 block text-xs font-semibold text-gray-700">
                    Address Type
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Home", "Office", "Other"].map((type) => {
                      const Icon = typeIcon[type];

                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => updateField("type", type)}
                          className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 text-xs font-semibold transition ${
                            form.type === type
                              ? "border-[#F0783C] bg-orange-50 text-[#E66A30]"
                              : "border-gray-200 text-gray-600 hover:bg-gray-50"
                          }`}
                        >
                          <Icon size={16} />
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* CONTACT DETAILS */}
                <h3 className="mb-3 border-b border-gray-100 pb-2 text-xs font-bold text-gray-900">
                  Contact Details
                </h3>

                <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Receiver Name" required>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        updateField("name", e.target.value)
                      }
                      placeholder="Enter receiver name"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Mobile Number" required>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        updateField("phone", e.target.value)
                      }
                      placeholder="Enter mobile number"
                      className={inputClass}
                    />
                  </Field>
                </div>

                {/* ADDRESS DETAILS */}
                <h3 className="mb-3 border-b border-gray-100 pb-2 text-xs font-bold text-gray-900">
                  Address Details
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Field label="House No. / Street / Area" required>
                      <textarea
                        rows={2}
                        value={form.address}
                        onChange={(e) =>
                          updateField("address", e.target.value)
                        }
                        placeholder="House number, street, area..."
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <Field label="Landmark">
                    <input
                      type="text"
                      value={form.landmark}
                      onChange={(e) =>
                        updateField("landmark", e.target.value)
                      }
                      placeholder="Near landmark (optional)"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="PIN Code" required>
                    <input
                      type="text"
                      maxLength={6}
                      value={form.pincode}
                      onChange={(e) =>
                        updateField(
                          "pincode",
                          e.target.value.replace(/\D/g, "")
                        )
                      }
                      placeholder="6-digit PIN code"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="City" required>
                    <input
                      type="text"
                      value={form.city}
                      onChange={(e) =>
                        updateField("city", e.target.value)
                      }
                      placeholder="Enter city"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="State" required>
                    <input
                      type="text"
                      value={form.state}
                      onChange={(e) =>
                        updateField("state", e.target.value)
                      }
                      placeholder="Enter state"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Country" required>
                    <input
                      type="text"
                      value={form.country}
                      onChange={(e) =>
                        updateField("country", e.target.value)
                      }
                      placeholder="Enter country"
                      className={inputClass}
                    />
                  </Field>
                </div>

                <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
                  <input
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={(e) =>
                      updateField("isDefault", e.target.checked)
                    }
                    className="h-4 w-4 accent-[#F0783C]"
                  />
                  <span className="text-xs font-semibold text-gray-700">
                    Set this as my default delivery address
                  </span>
                </label>

                <div className="mt-6 flex flex-wrap justify-end gap-2 border-t border-gray-100 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#e5672c] disabled:opacity-60"
                  >
                    <Save size={14} />
                    {saving ? "Saving..." : "Save Address"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* DELETE CONFIRMATION */}
        {deleteId && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-3">
            <div className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                <Trash2 size={22} />
              </div>

              <h3 className="mt-4 text-center text-sm font-bold text-gray-900">
                Delete Address?
              </h3>
              <p className="mt-2 text-center text-xs leading-5 text-gray-500">
                Are you sure you want to delete this saved address? This
                action cannot be undone.
              </p>

              <div className="mt-5 flex gap-2">
                <button
                  onClick={() => setDeleteId(null)}
                  className="flex-1 rounded-lg border border-gray-200 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 rounded-lg bg-red-500 py-2.5 text-xs font-semibold text-white hover:bg-red-600"
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
