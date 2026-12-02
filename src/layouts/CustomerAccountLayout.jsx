import React, { useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { ChevronRight, ShoppingBag } from "lucide-react";

import CustomerHeader from "../components/customer/CustomerHeader";
import CustomerSidebar from "../components/customer/CustomerSidebar";

const navigationItems = [
  { label: "Dashboard", path: "/account/dashboard" },
  { label: "My Profile", path: "/account/profile" },
  { label: "My Addresses", path: "/account/addresses" },
  { label: "My Orders", path: "/account/orders" },
  { label: "My Wishlist", path: "/account/wishlist" },
  { label: "My Reviews", path: "/account/reviews" },
  { label: "My Quotations", path: "/account/quotations" },
  { label: "Custom Packaging", path: "/account/custom-packaging" },
  { label: "Notifications", path: "/account/notifications" },
  { label: "Help & Support", path: "/account/support" },
];

const getStoredCustomer = () => {
  try {
    const storedUser =
      localStorage.getItem("packmate_user") || localStorage.getItem("user");

    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

const getCustomerName = (customer) => {
  if (!customer) return "Customer";

  return (
    customer.name ||
    customer.fullName ||
    customer.firstName ||
    customer.username ||
    customer.customerName ||
    "Customer"
  );
};

export default function CustomerAccountLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const customer = useMemo(() => getStoredCustomer(), []);
  const customerName = getCustomerName(customer);

  const customerEmail =
    customer?.email || customer?.Email || "Welcome to your account";

  const pageTitle =
    navigationItems.find((item) => item.path === location.pathname)?.label ||
    "My Account";

  const handleLogout = () => {
    localStorage.removeItem("packmate_user");
    localStorage.removeItem("packmate_token");

    // Remove these if your customer login uses these keys.
    localStorage.removeItem("user");
    localStorage.removeItem("token");

    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-gray-800">
      {/* HEADER */}
      <CustomerHeader
        customer={customer}
        customerName={customerName}
        onMenuClick={() => setSidebarOpen(true)}
        onLogout={handleLogout}
      />

      {/* SIDEBAR */}
      <CustomerSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        customerName={customerName}
        customerEmail={customerEmail}
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}
      <main className="min-h-screen pt-[72px] lg:pl-[270px]">
        {/* PAGE TITLE BAR */}
        <div className="border-b border-gray-200 bg-white px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="mb-1 flex items-center gap-2 text-[11px] text-gray-400">
                <span>My Account</span>
                <ChevronRight size={13} />
                <span className="font-semibold text-[#E96D32]">
                  {pageTitle}
                </span>
              </div>

              <h2 className="text-lg font-bold text-gray-800 sm:text-xl">
                {pageTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 rounded-lg border border-orange-200 px-3 py-2 text-xs font-bold text-[#E96D32] transition hover:bg-orange-50 sm:text-sm"
            >
              <ShoppingBag size={16} />
              <span className="hidden sm:inline">Shop Now</span>
            </button>
          </div>
        </div>

        {/* CHILD ROUTE PAGE */}
        <div className="min-h-[calc(100vh-160px)] px-2  pt-1 sm:px-6 sm:pb-6 sm:pt-3 lg:px-4  lg:pt-1">
          <Outlet />
        </div>

        {/* FOOTER */}
        <footer className="border-t border-gray-200 bg-white px-4 py-4 text-center text-[11px] text-gray-400 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} PackMate. All rights reserved.
        </footer>
      </main>
    </div>
  );
}
