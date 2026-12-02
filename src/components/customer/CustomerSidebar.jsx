
import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  Package,
  Heart,
  MessageSquare,
  FileText,
  Box,
  MapPin,
  Bell,
  Headset,
  LogOut,
  X,
} from "lucide-react";

const navigationGroups = [
  {
    title: "MY ACCOUNT",
    items: [
      { label: "Dashboard", path: "/account/dashboard", icon: LayoutDashboard },
      { label: "My Profile", path: "/account/profile", icon: UserRound },
      { label: "My Addresses", path: "/account/addresses", icon: MapPin },
    ],
  },
  {
    title: "ORDERS & SHOPPING",
    items: [
      { label: "My Orders", path: "/account/orders", icon: Package },
      { label: "My Wishlist", path: "/account/wishlist", icon: Heart },
      { label: "My Reviews", path: "/account/reviews", icon: MessageSquare },
    ],
  },
  {
    title: "MY REQUESTS",
    items: [
      { label: "My Quotations", path: "/account/quotations", icon: FileText },
      { label: "Custom Packaging", path: "/account/custom-packaging", icon: Box },
    ],
  },
  {
    title: "HELP & SUPPORT",
    items: [
      { label: "Notifications", path: "/account/notifications", icon: Bell },
      { label: "Help & Support", path: "/account/support", icon: Headset },
    ],
  },
];

export default function CustomerSidebar({
  open,
  onClose,
  customerName,
  customerEmail,
  onLogout,
}) {
  const navigate = useNavigate();

  const initials =
    customerName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "C";

  return (
    <>
      {/* MOBILE OVERLAY */}
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed bottom-0 left-0 top-[72px] z-50 flex w-[270px] flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:z-30 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* CUSTOMER INFO */}
        {/* <div className="border-b border-gray-100 px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#F0783C] to-[#EA580C] text-sm font-bold text-white shadow-sm">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-gray-800">
                {customerName}
              </p>
              <p className="truncate text-xs text-gray-400">
                {customerEmail}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 lg:hidden"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>
        </div> */}

        {/* NAVIGATION */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {navigationGroups.map((group) => (
            <div key={group.title} className="mb-5">
              <p className="mb-2 px-3 text-[10px] font-bold tracking-[1.2px] text-gray-400">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={onClose}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-all ${
                          isActive
                            ? "bg-orange-50 text-[#E96D32]"
                            : "text-gray-600 hover:bg-gray-50 hover:text-[#E96D32]"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            size={18}
                            strokeWidth={isActive ? 2.4 : 1.9}
                            className={
                              isActive
                                ? "text-[#F0783C]"
                                : "text-gray-400 group-hover:text-[#F0783C]"
                            }
                          />
                          <span className="flex-1">{item.label}</span>
                          {isActive && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#F0783C]" />
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* HELP BOX + LOGOUT */}
        <div className="border-t border-gray-100 p-4">
          <div className="mb-3 rounded-xl bg-orange-50 p-3">
            <div className="mb-1 flex items-center gap-2 text-[#E96D32]">
              <Headset size={17} />
              <span className="text-xs font-bold">Need Help?</span>
            </div>

            <p className="text-[11px] leading-relaxed text-gray-500">
              Have questions about your order? Our support team is here to help.
            </p>

            <button
              type="button"
              onClick={() => {
                navigate("/account/support");
                onClose();
              }}
              className="mt-2 text-[11px] font-bold text-[#E96D32] hover:underline"
            >
              Contact Support
            </button>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-50"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
