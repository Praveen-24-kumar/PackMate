
import React, { useEffect, useState } from "react";
import {
  Store,
  Globe,
  Receipt,
  Truck,
  CreditCard,
  Bell,
  ShieldCheck,
  Save,
  Upload,
  RefreshCw,
  CheckCircle2,
  Image as ImageIcon,
  Mail,
  Phone,
  MapPin,
  Building2,
  IndianRupee,
  Clock,
  Settings,
  Lock,
  AlertTriangle,
} from "lucide-react";

const STORAGE_KEY = "packmate_store_settings";

const defaultSettings = {
  storeName: "PackMate",
  storeEmail: "",
  storePhone: "",
  website: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  gstNumber: "",
  logo: "",

  currency: "INR",
  currencySymbol: "₹",
  timezone: "Asia/Kolkata",
  dateFormat: "DD/MM/YYYY",
  language: "English",

  taxEnabled: true,
  defaultGst: "18",

  shippingEnabled: true,
  shippingCharge: "50",
  freeShippingLimit: "999",
  estimatedDelivery: "5-7",

  codEnabled: true,
  onlinePaymentEnabled: true,
  upiEnabled: true,

  orderNotification: true,
  paymentNotification: true,
  customerNotification: true,
  lowStockNotification: true,
  newReviewNotification: true,

  storeOpen: true,
  maintenanceMode: false,
};

const menuItems = [
  { id: "store", label: "Store Information", icon: Store },
  { id: "general", label: "General Settings", icon: Globe },
  { id: "tax", label: "Tax & GST", icon: Receipt },
  { id: "shipping", label: "Shipping Settings", icon: Truck },
  { id: "payment", label: "Payment Settings", icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Store Status", icon: ShieldCheck },
];

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved && typeof saved === "object"
      ? { ...defaultSettings, ...saved }
      : defaultSettings;
  } catch {
    return defaultSettings;
  }
}

function InputField({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  icon: Icon,
  ...props
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
        {label}
      </label>

      <div className="relative">
        {Icon && (
          <Icon
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
        )}

        <input
          type={type}
          name={name}
          value={value ?? ""}
          onChange={onChange}
          placeholder={placeholder}
          {...props}
          className={`w-full rounded-lg border border-[#e1e5ec] bg-white px-3 py-2.5 text-[12px] text-gray-700 outline-none transition focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100 ${
            Icon ? "pl-9" : ""
          }`}
        />
      </div>
    </div>
  );
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold text-gray-600">
        {label}
      </label>

      <select
        name={name}
        value={value ?? ""}
        onChange={onChange}
        className="w-full rounded-lg border border-[#e1e5ec] bg-white px-3 py-2.5 text-[12px] text-gray-700 outline-none focus:border-[#F0783C] focus:ring-2 focus:ring-orange-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[#edf0f4] py-3 last:border-0">
      <div>
        <p className="text-[12px] font-semibold text-gray-700">{label}</p>
        {description && (
          <p className="mt-0.5 text-[11px] text-gray-400">{description}</p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-[#F0783C]" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function SectionCard({ title, description, children }) {
  return (
    <div className="rounded-xl border border-[#e5e9f0] bg-white p-4 shadow-sm md:p-5">
      <div className="mb-5 border-b border-[#edf0f4] pb-3">
        <h3 className="text-[14px] font-bold text-gray-800">{title}</h3>
        {description && (
          <p className="mt-1 text-[11px] text-gray-400">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState("store");
  const [settings, setSettings] = useState(readSettings);
  const [saved, setSaved] = useState(false);
  const [logoError, setLogoError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleToggle = (name, value) => {
    setSettings((prev) => ({
      ...prev,
      [name]: value,
    }));

    setSaved(false);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setLogoError("Please select a valid image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoError("Logo size must be less than 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setSettings((prev) => ({
        ...prev,
        logo: reader.result,
      }));
      setLogoError("");
      setSaved(false);
    };

    reader.onerror = () => {
      setLogoError("Unable to read this image.");
    };

    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      setSaved(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      alert("Unable to save settings. Please check available browser storage.");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all store settings?"
    );

    if (!confirmed) return;

    setSettings({ ...defaultSettings });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSettings));
    setSaved(false);
    setLogoError("");
  };

  const renderStore = () => (
    <div className="space-y-4">
      <SectionCard
        title="Store Profile"
        description="Manage your store name and business contact information."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <InputField
            label="Store Name"
            name="storeName"
            value={settings.storeName}
            onChange={handleChange}
            placeholder="Enter store name"
            icon={Store}
          />
          <InputField
            label="Store Email"
            name="storeEmail"
            value={settings.storeEmail}
            onChange={handleChange}
            placeholder="store@example.com"
            type="email"
            icon={Mail}
          />
          <InputField
            label="Phone Number"
            name="storePhone"
            value={settings.storePhone}
            onChange={handleChange}
            placeholder="Enter phone number"
            icon={Phone}
          />
          <InputField
            label="Website"
            name="website"
            value={settings.website}
            onChange={handleChange}
            placeholder="https://yourstore.com"
            icon={Globe}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Store Address"
        description="Your registered business address."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <InputField
              label="Full Address"
              name="address"
              value={settings.address}
              onChange={handleChange}
              placeholder="Enter complete address"
              icon={MapPin}
            />
          </div>
          <InputField
            label="City"
            name="city"
            value={settings.city}
            onChange={handleChange}
            placeholder="Enter city"
          />
          <InputField
            label="State"
            name="state"
            value={settings.state}
            onChange={handleChange}
            placeholder="Enter state"
          />
          <InputField
            label="PIN Code"
            name="pincode"
            value={settings.pincode}
            onChange={handleChange}
            placeholder="Enter PIN code"
          />
          <InputField
            label="Country"
            name="country"
            value={settings.country}
            onChange={handleChange}
            placeholder="Enter country"
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Store Logo"
        description="Upload your business logo. PNG, JPG and WEBP supported."
      >
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50">
            {settings.logo ? (
              <img
                src={settings.logo}
                alt="Store Logo"
                className="h-full w-full object-contain"
              />
            ) : (
              <ImageIcon size={30} className="text-gray-300" />
            )}
          </div>

          <div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-[11px] font-semibold text-white hover:bg-[#e5682f]">
              <Upload size={14} />
              Upload Logo
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </label>

            <p className="mt-2 text-[10px] text-gray-400">
              Recommended: Square image, maximum 2MB.
            </p>

            {settings.logo && (
              <button
                onClick={() => handleToggle("logo", "")}
                className="mt-2 text-[11px] font-semibold text-red-500 hover:underline"
              >
                Remove Logo
              </button>
            )}

            {logoError && (
              <p className="mt-2 text-[11px] text-red-500">{logoError}</p>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );

  const renderGeneral = () => (
    <SectionCard
      title="General Preferences"
      description="Configure the default format and regional settings of your store."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <SelectField
          label="Currency"
          name="currency"
          value={settings.currency}
          onChange={handleChange}
          options={[
            { value: "INR", label: "Indian Rupee (INR)" },
            { value: "USD", label: "US Dollar (USD)" },
            { value: "EUR", label: "Euro (EUR)" },
            { value: "GBP", label: "British Pound (GBP)" },
            { value: "AED", label: "UAE Dirham (AED)" },
          ]}
        />

        <SelectField
          label="Currency Symbol"
          name="currencySymbol"
          value={settings.currencySymbol}
          onChange={handleChange}
          options={[
            { value: "₹", label: "₹ - Rupee" },
            { value: "$", label: "$ - Dollar" },
            { value: "€", label: "€ - Euro" },
            { value: "£", label: "£ - Pound" },
            { value: "د.إ", label: "د.إ - Dirham" },
          ]}
        />

        <SelectField
          label="Time Zone"
          name="timezone"
          value={settings.timezone}
          onChange={handleChange}
          options={[
            { value: "Asia/Kolkata", label: "India (Asia/Kolkata)" },
            { value: "UTC", label: "UTC" },
            { value: "Asia/Dubai", label: "Dubai" },
            { value: "Europe/London", label: "London" },
            { value: "America/New_York", label: "New York" },
          ]}
        />

        <SelectField
          label="Date Format"
          name="dateFormat"
          value={settings.dateFormat}
          onChange={handleChange}
          options={[
            { value: "DD/MM/YYYY", label: "DD/MM/YYYY" },
            { value: "MM/DD/YYYY", label: "MM/DD/YYYY" },
            { value: "YYYY-MM-DD", label: "YYYY-MM-DD" },
          ]}
        />

        <SelectField
          label="Store Language"
          name="language"
          value={settings.language}
          onChange={handleChange}
          options={[
            { value: "English", label: "English" },
            { value: "Hindi", label: "Hindi" },
          ]}
        />
      </div>
    </SectionCard>
  );

  const renderTax = () => (
    <div className="space-y-4">
      <SectionCard
        title="GST Configuration"
        description="Manage your store's basic tax preferences."
      >
        <Toggle
          label="Enable GST"
          description="Enable or disable GST configuration for your store."
          checked={settings.taxEnabled}
          onChange={(value) => handleToggle("taxEnabled", value)}
        />

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <InputField
            label="GSTIN Number"
            name="gstNumber"
            value={settings.gstNumber}
            onChange={handleChange}
            placeholder="Enter GSTIN"
          />

          <SelectField
            label="Default GST Rate"
            name="defaultGst"
            value={settings.defaultGst}
            onChange={handleChange}
            options={[
              { value: "0", label: "0%" },
              { value: "5", label: "5%" },
              { value: "12", label: "12%" },
              { value: "18", label: "18%" },
              { value: "28", label: "28%" },
            ]}
          />
        </div>

        <div className="mt-4 rounded-lg border border-amber-100 bg-amber-50 p-3">
          <div className="flex gap-2">
            <AlertTriangle size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-[11px] leading-5 text-amber-800">
              Default GST rate is a store preference only. Actual GST must be
              determined using the applicable product classification and tax
              rules.
            </p>
          </div>
        </div>
      </SectionCard>
    </div>
  );

  const renderShipping = () => (
    <SectionCard
      title="Shipping Configuration"
      description="Configure basic delivery charges and shipping availability."
    >
      <Toggle
        label="Enable Shipping"
        description="Allow customers to select shipping during checkout."
        checked={settings.shippingEnabled}
        onChange={(value) => handleToggle("shippingEnabled", value)}
      />

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <InputField
          label="Standard Shipping Charge"
          name="shippingCharge"
          type="number"
          value={settings.shippingCharge}
          onChange={handleChange}
          placeholder="50"
          icon={IndianRupee}
        />

        <InputField
          label="Free Shipping Above"
          name="freeShippingLimit"
          type="number"
          value={settings.freeShippingLimit}
          onChange={handleChange}
          placeholder="999"
          icon={IndianRupee}
        />

        <SelectField
          label="Estimated Delivery"
          name="estimatedDelivery"
          value={settings.estimatedDelivery}
          onChange={handleChange}
          options={[
            { value: "1-2", label: "1-2 Days" },
            { value: "2-3", label: "2-3 Days" },
            { value: "3-5", label: "3-5 Days" },
            { value: "5-7", label: "5-7 Days" },
            { value: "7-10", label: "7-10 Days" },
          ]}
        />
      </div>
    </SectionCard>
  );

  const renderPayment = () => (
    <SectionCard
      title="Payment Methods"
      description="Choose which payment methods are available to customers."
    >
      <Toggle
        label="Cash on Delivery"
        description="Allow customers to pay when their order is delivered."
        checked={settings.codEnabled}
        onChange={(value) => handleToggle("codEnabled", value)}
      />

      <Toggle
        label="Online Payment"
        description="Allow online payments through a payment gateway."
        checked={settings.onlinePaymentEnabled}
        onChange={(value) => handleToggle("onlinePaymentEnabled", value)}
      />

      <Toggle
        label="UPI Payment"
        description="Enable UPI as a checkout payment option."
        checked={settings.upiEnabled}
        onChange={(value) => handleToggle("upiEnabled", value)}
      />

      <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-3">
        <p className="text-[11px] leading-5 text-blue-700">
          These options only save payment preferences in this prototype.
          Actual online payments require a payment gateway integration such
          as Razorpay or another supported provider.
        </p>
      </div>
    </SectionCard>
  );

  const renderNotifications = () => (
    <SectionCard
      title="Notification Preferences"
      description="Choose which store events should trigger notifications."
    >
      <Toggle
        label="New Order Notifications"
        description="Notify when a new customer order is received."
        checked={settings.orderNotification}
        onChange={(value) => handleToggle("orderNotification", value)}
      />

      <Toggle
        label="Payment Notifications"
        description="Notify when a payment status changes."
        checked={settings.paymentNotification}
        onChange={(value) => handleToggle("paymentNotification", value)}
      />

      <Toggle
        label="Customer Notifications"
        description="Notify when a new customer registers."
        checked={settings.customerNotification}
        onChange={(value) => handleToggle("customerNotification", value)}
      />

      <Toggle
        label="Low Stock Alerts"
        description="Notify when product stock reaches its minimum level."
        checked={settings.lowStockNotification}
        onChange={(value) => handleToggle("lowStockNotification", value)}
      />

      <Toggle
        label="New Review Notifications"
        description="Notify when a customer submits a product review."
        checked={settings.newReviewNotification}
        onChange={(value) => handleToggle("newReviewNotification", value)}
      />
    </SectionCard>
  );

  const renderSecurity = () => (
    <div className="space-y-4">
      <SectionCard
        title="Store Availability"
        description="Control whether customers can place orders."
      >
        <Toggle
          label="Store Open"
          description="When disabled, customers should not be allowed to place new orders."
          checked={settings.storeOpen}
          onChange={(value) => handleToggle("storeOpen", value)}
        />

        <Toggle
          label="Maintenance Mode"
          description="Enable maintenance mode when the store is being updated."
          checked={settings.maintenanceMode}
          onChange={(value) => handleToggle("maintenanceMode", value)}
        />

        <div className="mt-4 rounded-lg border border-amber-100 bg-amber-50 p-3">
          <div className="flex gap-2">
            <Lock size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <p className="text-[11px] leading-5 text-amber-800">
              These settings currently save locally. They will not block
              checkout or restrict customer access until connected to the
              actual customer routes and backend.
            </p>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Current Store Status"
        description="Overview of your store availability settings."
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#e5e9f0] p-4">
            <p className="text-[11px] text-gray-500">Store Availability</p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  settings.storeOpen ? "bg-green-500" : "bg-red-500"
                }`}
              />
              <span className="text-[14px] font-bold text-gray-800">
                {settings.storeOpen ? "Open" : "Closed"}
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-[#e5e9f0] p-4">
            <p className="text-[11px] text-gray-500">Maintenance</p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  settings.maintenanceMode ? "bg-amber-500" : "bg-green-500"
                }`}
              />
              <span className="text-[14px] font-bold text-gray-800">
                {settings.maintenanceMode ? "Enabled" : "Disabled"}
              </span>
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "store":
        return renderStore();
      case "general":
        return renderGeneral();
      case "tax":
        return renderTax();
      case "shipping":
        return renderShipping();
      case "payment":
        return renderPayment();
      case "notifications":
        return renderNotifications();
      case "security":
        return renderSecurity();
      default:
        return renderStore();
    }
  };

  const activeItem = menuItems.find((item) => item.id === activeTab);

  return (
    <div className="min-h-screen bg-[#f5f7fb] p-4 md:p-6">
      {/* PAGE HEADER */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-orange-100 p-2 text-[#F0783C]">
              <Settings size={21} />
            </div>
            <h1 className="text-[22px] font-bold text-gray-800">
              Admin Settings
            </h1>
          </div>
          <p className="mt-1 text-[12px] text-gray-500">
            Manage your store preferences, payments and business configuration.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleReset}
            className="flex items-center justify-center gap-2 rounded-lg border border-[#e1e5ec] bg-white px-3 py-2.5 text-[11px] font-semibold text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={14} />
            Reset
          </button>

          <button
            onClick={handleSave}
            className="flex items-center justify-center gap-2 rounded-lg bg-[#F0783C] px-4 py-2.5 text-[11px] font-semibold text-white shadow-sm hover:bg-[#e5682f]"
          >
            <Save size={15} />
            Save Settings
          </button>
        </div>
      </div>

      {saved && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-[12px] font-medium text-green-700">
          <CheckCircle2 size={16} />
          Settings saved successfully!
        </div>
      )}

      {/* SETTINGS LAYOUT */}
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">
        {/* LEFT SIDEBAR */}
        <div className="rounded-xl border border-[#e5e9f0] bg-white p-3 shadow-sm">
          <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
            Settings Menu
          </p>

          <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {menuItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  setActiveTab(id);
                  setSaved(false);
                }}
                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-3 text-left text-[12px] font-semibold transition lg:w-full ${
                  activeTab === id
                    ? "bg-orange-50 text-[#F0783C]"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                }`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* RIGHT CONTENT */}
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between rounded-xl border border-[#e5e9f0] bg-white px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2">
              {activeItem && (
                <activeItem.icon size={17} className="text-[#F0783C]" />
              )}
              <div>
                <h2 className="text-[13px] font-bold text-gray-800">
                  {activeItem?.label}
                </h2>
                <p className="text-[10px] text-gray-400">
                  Configure your {activeItem?.label.toLowerCase()}
                </p>
              </div>
            </div>

            <span className="rounded-md bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700">
              Local Settings
            </span>
          </div>

          {renderContent()}

          <div className="mt-4 flex justify-end">
            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-lg bg-[#F0783C] px-5 py-2.5 text-[12px] font-semibold text-white hover:bg-[#e5682f]"
            >
              <Save size={15} />
              Save Changes
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-gray-400">
        <span>PackMate Store Administration</span>
        <span>Settings are saved in this browser</span>
      </div>
    </div>
  );
}
