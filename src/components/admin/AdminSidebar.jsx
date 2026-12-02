
import React, { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  FolderTree,
  Tags,
  Layers,
  FileText,
  Palette,
  Star,
  Ticket,
  Boxes,
  Truck,
  Receipt,
  BarChart3,
  Settings,
  ChevronRight,
  X,
  Headphones ,
} from "lucide-react";


// ================= MENU GROUPS =================

const menuGroups = [
  {
    // title: "Overview",
    items: [
      {
        label: "Dashboard",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Catalog Management",
    items: [
      { label: "Products", path: "/admin/products", icon: Package },
      { label: "Categories", path: "/admin/categories", icon: FolderTree },
      { label: "Brands", path: "/admin/brands", icon: Tags },
      { label: "Bulk Pricing", path: "/admin/bulk-pricing", icon: Layers },
    ],
  },
  {
    title: "Sales & Customers",
    items: [
      { label: "Orders", path: "/admin/orders", icon: ShoppingCart },
      { label: "Customers", path: "/admin/customers", icon: Users },
      { label: "Quotations", path: "/admin/quotations", icon: FileText },
      {
        label: "Custom Packaging",
        path: "/admin/custom-packaging",
        icon: Palette,
      },
      { label: "Reviews", path: "/admin/reviews", icon: Star },
      { label: "Coupons", path: "/admin/coupons", icon: Ticket },
    ],
  },
  {
    title: "Operations",
    items: [
      { label: "Inventory", path: "/admin/inventory", icon: Boxes },
      { label: "Shipping", path: "/admin/shipping", icon: Truck },
      { label: "GST & Tax", path: "/admin/gst", icon: Receipt },

    ],
  },
  {
    title: "Analytics",
    items: [
      { label: "Reports", path: "/admin/reports", icon: BarChart3 },
    ],
  },
  {
    title: "Configuration",
    items: [
      { label: "Support Tickets",path: "/admin/support-tickets",icon: Headphones},
      { label: "Settings", path: "/admin/settings", icon: Settings },
    ],
  },
];

// ================= THEME COLORS =================

const themeColors = {
  purple: "#6956E8",
  blue: "#2478F2",
  orange: "#F0783C",
  green: "#24AEBA",
  red: "#ED5366",
};

// ================= COMPONENT =================

export default function AdminSidebar({
  open = false,
  onClose = () => {},
  themeColor = "orange",
  customColor = "",
  sidebarScheme = "default",
  darkMode = false,
}) {
  const [hovered, setHovered] = useState(false);

  const location = useLocation();

  // Primary theme color
  const primaryColor =
    customColor || themeColors[themeColor] || themeColors.orange;

  // Desktop expanded / collapsed
  const isExpanded = open || hovered;

  // ================= SIDEBAR BACKGROUNDS =================

  const sidebarBackgrounds = {
    default: darkMode ? "#0F172A" : "#FFFFFF",
    dark: "#142448",
    primary: primaryColor,
    gradient: `linear-gradient(145deg, ${primaryColor}, #8751D5)`,
  };

  const isColoredSidebar = ["dark", "primary", "gradient"].includes(
    sidebarScheme
  );

  const sidebarBackground =
    sidebarBackgrounds[sidebarScheme] || sidebarBackgrounds.default;

  // ================= TEXT COLORS =================

  const textColor = isColoredSidebar
    ? "#FFFFFF"
    : darkMode
      ? "#E2E8F0"
      : "#334155";

  const mutedColor = isColoredSidebar
    ? "rgba(255,255,255,0.65)"
    : darkMode
      ? "#94A3B8"
      : "#94A3B8";

  const borderColor = isColoredSidebar
    ? "rgba(255,255,255,0.14)"
    : darkMode
      ? "#334155"
      : "#E2E8F0";

  // ================= ACTIVE ROUTE =================

  const isPathActive = (path) => {
    if (path === "/admin/dashboard") {
      return location.pathname === path;
    }

    return (
      location.pathname === path ||
      location.pathname.startsWith(`${path}/`)
    );
  };

  // ================= NAVIGATION =================

  const handleNavigation = () => {
    // Mobile par navigation ke baad sidebar close hoga.
    // Desktop par expanded/collapsed state maintain rahegi.
    if (window.innerWidth < 1024) {
      onClose();
    }
  };

  return (
    <>
      {/* ================= MOBILE OVERLAY ================= */}

      {open && (
        <div
          className="
            fixed inset-x-0 bottom-0 top-[76px]
            z-40 bg-slate-950/50
            backdrop-blur-[2px] lg:hidden
          "
          onClick={onClose}
        />
      )}

      {/* ================= SIDEBAR ================= */}

      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`
          fixed left-0 top-[76px] z-50
          flex h-[calc(100vh-76px)] flex-col
          border-r shadow-xl
          transition-[width,transform]
          duration-300 ease-in-out

          ${
            open
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }

          ${isExpanded ? "w-[270px]" : "w-[82px]"}
        `}
        style={{
          background: sidebarBackground,
          borderColor,
          color: textColor,
        }}
      >
        {/* ================= MOBILE CLOSE BUTTON ================= */}

        <div
          className="
            flex h-[60px] shrink-0
            items-center justify-end
            border-b px-4 lg:hidden
          "
          style={{ borderColor }}
        >
          <button
            type="button"
            onClick={onClose}
            className="
              rounded-lg p-2
              transition-all duration-200
              hover:bg-black/10
            "
            aria-label="Close sidebar"
          >
            <X size={19} />
          </button>
        </div>

        {/* ================= NAVIGATION ================= */}

        <nav
          className="
            custom-sidebar-scrollbar
            flex-1 overflow-y-auto
            overflow-x-hidden px-3 py-5
          "
        >
          {menuGroups.map((group) => (
            <div key={group.title} className="mb-5">

              {/* GROUP TITLE */}

              {isExpanded ? (
                <p
                  className="
                    mb-2 px-3
                    text-[9px] font-extrabold
                    uppercase tracking-[1.5px]
                  "
                  style={{ color: mutedColor }}
                >
                  {group.title}
                </p>
              ) : (
                <div
                  className="mx-auto mb-3 h-px w-8"
                  style={{
                    backgroundColor: borderColor,
                  }}
                />
              )}

              {/* MENU ITEMS */}

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isPathActive(item.path);

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={handleNavigation}
                      title={!isExpanded ? item.label : undefined}
                      className={`
                        group relative flex h-11
                        items-center rounded-xl
                        text-xs font-semibold
                        transition-all duration-200

                        ${
                          isExpanded
                            ? "gap-3 px-3"
                            : "justify-center px-0"
                        }
                      `}
                      style={{
                        backgroundColor: active
                          ? isColoredSidebar
                            ? "rgba(255,255,255,0.20)"
                            : `${primaryColor}18`
                          : "transparent",

                        color: active
                          ? isColoredSidebar
                            ? "#FFFFFF"
                            : primaryColor
                          : textColor,
                      }}
                    >
                      {/* ACTIVE INDICATOR */}

                      {active && (
                        <span
                          className="
                            absolute left-0 top-2
                            h-7 w-[3px]
                            rounded-r-full
                          "
                          style={{
                            backgroundColor: isColoredSidebar
                              ? "#FFFFFF"
                              : primaryColor,
                          }}
                        />
                      )}

                      {/* MENU ICON */}

                      <Icon
                        size={19}
                        strokeWidth={active ? 2.5 : 2}
                        className="shrink-0"
                      />

                      {/* EXPANDED LABEL */}

                      {isExpanded && (
                        <>
                          <span className="flex-1 truncate">
                            {item.label}
                          </span>

                          {active && (
                            <ChevronRight
                              size={15}
                              className="shrink-0"
                            />
                          )}
                        </>
                      )}

                      {/* COLLAPSED TOOLTIP */}

                      {!isExpanded && (
                        <span
                          className="
                            pointer-events-none
                            absolute left-[70px] z-[100]
                            hidden whitespace-nowrap
                            rounded-lg bg-slate-900
                            px-3 py-2 text-[11px]
                            font-semibold text-white
                            shadow-xl group-hover:block
                          "
                        >
                          {item.label}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* ================= SIDEBAR BOTTOM ================= */}

        <div
          className="shrink-0 border-t px-3 py-3"
          style={{ borderColor }}
        >
          {isExpanded ? (
            <p
              className="text-center text-[10px] font-medium"
              style={{ color: mutedColor }}
            >
              Admin Panel
            </p>
          ) : (
            <div
              className="mx-auto h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor: primaryColor,
              }}
            />
          )}
        </div>
      </aside>

      {/* ================= SCROLLBAR STYLES ================= */}

      <style>
        {`
          .custom-sidebar-scrollbar::-webkit-scrollbar {
            width: 4px;
          }

          .custom-sidebar-scrollbar::-webkit-scrollbar-track {
            background: transparent;
          }

          .custom-sidebar-scrollbar::-webkit-scrollbar-thumb {
            background: rgba(148,163,184,0.35);
            border-radius: 10px;
          }

          .custom-sidebar-scrollbar::-webkit-scrollbar-thumb:hover {
            background: rgba(148,163,184,0.65);
          }
        `}
      </style>
    </>
  );
}
