
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  UserRound,
  Settings,
  LogOut,
  Sun,
  Moon,
  SlidersHorizontal,
  X,
  Palette,
  LayoutGrid,
  Check,
  Info,
  Droplet,
  PanelLeft,
  Package,
} from "lucide-react";

// ================= THEME COLORS =================

const colors = [
  { name: "purple", label: "Purple", value: "#6956E8" },
  { name: "blue", label: "Blue", value: "#2478F2" },
  { name: "orange", label: "Orange", value: "#F0783C" },
  { name: "green", label: "Green", value: "#24AEBA" },
  { name: "red", label: "Red", value: "#ED5366" },
];

// ================= SIDEBAR OPTIONS =================

const sidebarOptions = [
  {
    name: "default",
    label: "Default",
    background: "#F1F5F9",
    text: "#64748B",
  },
  {
    name: "dark",
    label: "Dark",
    background: "#142448",
    text: "#FFFFFF",
  },
  {
    name: "primary",
    label: "Primary",
    background: "var(--admin-primary)",
    text: "#FFFFFF",
  },
  {
    name: "gradient",
    label: "Gradient",
    background: "linear-gradient(120deg, #24AEBA, #8751D5)",
    text: "#FFFFFF",
  },
];

// ================= ADMIN HEADER =================

export default function AdminHeader({
  onMenuClick,
  themeColor = "orange",
  setThemeColor = () => {},
  customColor = "",
  setCustomColor = () => {},
  sidebarScheme = "default",
  setSidebarScheme = () => {},
  darkMode = false,
  setDarkMode = () => {},
}) {
  const navigate = useNavigate();

  // ================= STATES =================

  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("colors");
  const [searchText, setSearchText] = useState("");

  // ================= ACTIVE THEME =================

  const activeColor =
    customColor ||
    colors.find((color) => color.name === themeColor)?.value ||
    "#F0783C";

  const isDark = darkMode;

  // ================= THEME CLASSES =================

  const panelBg = isDark ? "bg-slate-900" : "bg-[#F0F3FB]";
  const panelText = isDark ? "text-slate-100" : "text-[#253858]";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const borderColor = isDark ? "border-slate-700" : "border-[#DFE5F0]";
  const cardBg = isDark ? "bg-slate-800" : "bg-white";

  // ================= CLOSE ALL =================

  const closeAll = () => {
    setProfileOpen(false);
    setNotificationOpen(false);
    setSettingsOpen(false);
  };

  // ================= SELECT PRESET COLOR =================

  const selectPreset = (color) => {
    setThemeColor(color.name);
    setCustomColor("");
  };

  // ================= SEARCH =================

  const handleSearch = (event) => {
    event.preventDefault();

    if (searchText.trim()) {
      console.log("Search:", searchText.trim());
    }
  };

  // ================= LOGOUT =================

  const handleLogout = () => {
    localStorage.removeItem("packmate_token");
    localStorage.removeItem("packmate_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    sessionStorage.removeItem("packmate_token");
    sessionStorage.removeItem("packmate_user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    closeAll();
    navigate("/login");
  };

  // ================= PROFILE =================

  const storedUser = (() => {
    try {
      return JSON.parse(
        localStorage.getItem("packmate_user") ||
          localStorage.getItem("user") ||
          "{}"
      );
    } catch {
      return {};
    }
  })();

  const adminName =
    storedUser.name ||
    storedUser.Name ||
    storedUser.firstName ||
    storedUser.FirstName ||
    storedUser.username ||
    storedUser.Username ||
    "Store Admin";

  const adminInitials = adminName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <>
      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <header
        className="
          sticky top-0 z-40
          flex h-[76px] w-full
          items-center justify-between
          px-3 text-white
          shadow-sm backdrop-blur-xl
          sm:px-5 lg:px-7
        "
        style={{
          backgroundColor: activeColor,
          borderBottom: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        {/* ================= LEFT SIDE ================= */}

        <div className="flex min-w-0 items-center gap-3">

          {/* SIDEBAR TOGGLE */}

          <button
            type="button"
            onClick={onMenuClick}
            className="
              grid h-10 w-10 shrink-0
              place-items-center rounded-xl
              border border-white/20
              bg-white/10 text-white
              transition hover:bg-white/20
              active:scale-95
            "
            aria-label="Expand or collapse sidebar"
            title="Toggle Sidebar"
          >
            <Menu size={22} />
          </button>

          {/* PACKMATE BRANDING */}

          <div className="flex items-center gap-3">

            {/* LOGO ICON */}

            <div
              className="
                grid h-10 w-10 shrink-0
                place-items-center rounded-xl
                border border-white/25
                bg-white/15 shadow-sm
              "
            >
              <Package
                size={24}
                strokeWidth={2.4}
                className="text-white"
              />
            </div>

            {/* BRAND NAME */}

            <div className="hidden sm:block">
              <h1 className="text-lg font-extrabold tracking-wide text-white">
                PackMate
              </h1>

              <p className="text-[9px] font-semibold uppercase tracking-[2px] text-white/70">
                Packaging Solutions
              </p>
            </div>
          </div>
        </div>

        {/* ================= RIGHT SIDE ================= */}

        <div className="flex items-center gap-1 sm:gap-3">

          {/* ================= SEARCH ================= */}

          <form
            onSubmit={handleSearch}
            className="
              group flex h-10 w-10
              items-center overflow-hidden
              rounded-xl border border-white/25
              bg-white/10 transition-all
              duration-300 hover:w-40
              hover:bg-white/20
              focus-within:w-40
              sm:hover:w-64 sm:focus-within:w-64
            "
          >
            <button
              type="submit"
              className="grid h-10 w-10 shrink-0 place-items-center"
              aria-label="Search"
            >
              <Search size={19} />
            </button>

            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search anything..."
              className="
                h-full min-w-0 flex-1
                bg-transparent pr-3
                text-xs text-white
                opacity-0 outline-none
                transition-opacity
                group-hover:opacity-100
                group-focus-within:opacity-100
                placeholder:text-white/70
              "
            />
          </form>

          {/* ================= DARK / LIGHT MODE ================= */}

          <button
            type="button"
            onClick={() => setDarkMode(!darkMode)}
            className="rounded-xl p-2.5 transition hover:bg-white/15"
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          {/* ================= SETTINGS ================= */}

          <button
            type="button"
            onClick={() => {
              setSettingsOpen(true);
              setProfileOpen(false);
              setNotificationOpen(false);
            }}
            className="rounded-xl p-2.5 transition hover:bg-white/15"
            title="Theme Settings"
          >
            <Settings size={19} />
          </button>

          {/* ================= NOTIFICATIONS ================= */}

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationOpen(!notificationOpen);
                setProfileOpen(false);
                setSettingsOpen(false);
              }}
              className="relative rounded-xl p-2.5 transition hover:bg-white/15"
              aria-label="Notifications"
            >
              <Bell size={20} />

              <span className="
                absolute right-2 top-2
                h-2 w-2 rounded-full
                border-2 border-white bg-yellow-300
              " />
            </button>

            {notificationOpen && (
              <div
                className={`
                  absolute right-0 top-14 z-50
                  w-72 rounded-2xl border
                  p-4 shadow-xl
                  ${
                    isDark
                      ? "border-slate-700 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-800"
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    Notifications
                  </h3>

                  <span
                    className="
                      rounded-full px-2 py-1
                      text-[10px] font-bold text-white
                    "
                    style={{ backgroundColor: activeColor }}
                  >
                    2 new
                  </span>
                </div>

                <div className="mt-4 space-y-3">

                  <div
                    className={`
                      rounded-xl p-3
                      ${isDark ? "bg-slate-800" : "bg-slate-50"}
                    `}
                  >
                    <p className="text-xs font-bold">
                      New order received
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      A new packaging order needs review.
                    </p>
                  </div>

                  <div
                    className={`
                      rounded-xl p-3
                      ${isDark ? "bg-slate-800" : "bg-slate-50"}
                    `}
                  >
                    <p className="text-xs font-bold">
                      Low stock alert
                    </p>

                    <p className="mt-1 text-[11px] text-slate-500">
                      Check your courier bag inventory.
                    </p>
                  </div>

                </div>
              </div>
            )}
          </div>

          {/* ================= PROFILE ================= */}

          <div className="relative border-l border-white/25 pl-2 sm:pl-4">

            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationOpen(false);
                setSettingsOpen(false);
              }}
              className="flex items-center gap-2"
            >
              {/* PROFILE AVATAR */}

              <div
                className="
                  grid h-9 w-9 place-items-center
                  rounded-xl bg-white
                  text-sm font-black
                "
                style={{ color: activeColor }}
              >
                {adminInitials || "AD"}
              </div>

              {/* PROFILE NAME */}

              <div className="hidden text-left sm:block">
                <p className="text-xs font-extrabold">
                  {adminName}
                </p>

                <p className="mt-0.5 text-[10px] text-white/70">
                  Administrator
                </p>
              </div>

              <ChevronDown size={15} className="hidden sm:block" />
            </button>

            {/* PROFILE DROPDOWN */}

            {profileOpen && (
              <div
                className={`
                  absolute right-0 top-14 z-50
                  w-52 rounded-2xl border
                  p-2 shadow-xl
                  ${
                    isDark
                      ? "border-slate-700 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700"
                  }
                `}
              >
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate("/admin/profile");
                  }}
                  className="
                    flex w-full items-center gap-3
                    rounded-lg px-3 py-2.5
                    text-xs font-semibold
                    hover:bg-slate-500/10
                  "
                >
                  <UserRound size={16} />
                  My Profile
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="
                    flex w-full items-center gap-3
                    rounded-lg px-3 py-2.5
                    text-xs font-semibold
                    hover:bg-slate-500/10
                  "
                >
                  <Settings size={16} />
                  Theme Settings
                </button>

                <div className={`my-1 border-t ${borderColor}`} />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    flex w-full items-center gap-3
                    rounded-lg px-3 py-2.5
                    text-xs font-semibold
                    text-red-500
                    hover:bg-red-500/10
                  "
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ================================================== */}
      {/* SETTINGS DRAWER */}
      {/* ================================================== */}

      {settingsOpen && (
        <>
          {/* BACKDROP */}

          <div
            className="
              fixed inset-0 z-[80]
              bg-slate-950/35
              backdrop-blur-[1px]
            "
            onClick={closeAll}
          />

          {/* SETTINGS PANEL */}

          <section
            className={`
              fixed right-0 top-0 z-[90]
              flex h-[100dvh] w-full
              max-w-[458px] flex-col
              shadow-2xl
              ${panelBg} ${panelText}
            `}
          >

            {/* ================= DRAWER HEADER ================= */}

            <div
              className={`
                flex h-[74px] shrink-0
                items-center justify-between
                border-b px-5
                ${borderColor}
              `}
            >
              <div className="flex items-center gap-3">
                <SlidersHorizontal
                  size={23}
                  style={{ color: activeColor }}
                />

                <h2 className="text-lg font-extrabold">
                  Theme Settings
                </h2>
              </div>

              <button
                type="button"
                onClick={closeAll}
                className={`
                  rounded-lg p-2
                  transition hover:bg-slate-500/10
                  ${mutedText}
                `}
                aria-label="Close settings"
              >
                <X size={20} />
              </button>
            </div>

            {/* ================= TABS ================= */}

            <div
              className={`
                shrink-0 border-b px-5 py-5
                ${borderColor}
              `}
            >
              <div
                className={`
                  grid grid-cols-2 rounded-xl
                  border p-1
                  ${
                    isDark
                      ? "border-slate-700 bg-slate-800"
                      : "border-[#CFD8E8] bg-[#E4EAF5]"
                  }
                `}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab("colors")}
                  className={`
                    flex h-11 items-center
                    justify-center gap-2
                    rounded-xl text-sm font-semibold
                    transition
                    ${
                      activeTab === "colors"
                        ? `${cardBg} shadow-sm`
                        : mutedText
                    }
                  `}
                  style={
                    activeTab === "colors"
                      ? { color: activeColor }
                      : {}
                  }
                >
                  <Palette size={16} />
                  Colors
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab("layout")}
                  className={`
                    flex h-11 items-center
                    justify-center gap-2
                    rounded-xl text-sm font-semibold
                    transition
                    ${
                      activeTab === "layout"
                        ? `${cardBg} shadow-sm`
                        : mutedText
                    }
                  `}
                  style={
                    activeTab === "layout"
                      ? { color: activeColor }
                      : {}
                  }
                >
                  <LayoutGrid size={16} />
                  Layout
                </button>
              </div>
            </div>

            {/* ================= SETTINGS CONTENT ================= */}

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">

              {/* ================= COLORS TAB ================= */}

              {activeTab === "colors" && (
                <>
                  {/* PRESET COLORS */}

                  <p
                    className={`
                      mb-5 text-sm font-bold
                      uppercase tracking-wide
                      ${mutedText}
                    `}
                  >
                    Theme Colors
                  </p>

                  <div className="mb-5 flex items-center gap-4">

                    <div
                      className="
                        grid h-12 w-12 shrink-0
                        place-items-center rounded-full
                      "
                      style={{
                        backgroundColor: `${activeColor}20`,
                        color: activeColor,
                      }}
                    >
                      <Palette size={24} />
                    </div>

                    <div>
                      <h3 className="text-base font-bold">
                        Primary Color
                      </h3>

                      <p className={`mt-1 text-xs ${mutedText}`}>
                        Choose your preferred theme color
                      </p>
                    </div>
                  </div>

                  {/* COLOR GRID */}

                  <div className="grid grid-cols-2 gap-2.5">
                    {colors.map((color) => {
                      const selected =
                        !customColor && themeColor === color.name;

                      return (
                        <button
                          type="button"
                          key={color.name}
                          onClick={() => selectPreset(color)}
                          className={`
                            flex h-[52px]
                            items-center justify-between
                            rounded-xl border px-4
                            transition hover:shadow-sm
                            ${cardBg}
                            ${selected ? "border-2" : borderColor}
                          `}
                          style={
                            selected
                              ? { borderColor: color.value }
                              : {}
                          }
                        >
                          <span className="flex items-center gap-3 text-xs font-semibold">
                            <Droplet
                              size={17}
                              fill={color.value}
                              color={color.value}
                            />

                            {color.label}
                          </span>

                          {selected && (
                            <span
                              className="
                                grid h-5 w-5
                                place-items-center
                                rounded-full text-white
                              "
                              style={{
                                backgroundColor: color.value,
                              }}
                            >
                              <Check size={13} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* CUSTOM COLOR */}

                  <div
                    className={`
                      mt-5 rounded-xl border
                      p-4 ${borderColor} ${cardBg}
                    `}
                  >
                    <p className="mb-3 text-sm font-bold">
                      Custom Color
                    </p>

                    <div className="flex items-center gap-3">

                      <input
                        type="color"
                        value={customColor || activeColor}
                        onChange={(e) =>
                          setCustomColor(e.target.value)
                        }
                        className="
                          h-12 w-14 cursor-pointer
                          rounded-lg border-0
                          bg-transparent p-0
                        "
                        title="Choose any color"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold">
                          Choose Any Color
                        </p>

                        <p className={`mt-1 text-[11px] ${mutedText}`}>
                          Select your own preferred color
                        </p>
                      </div>

                      <span className="text-xs font-bold uppercase">
                        {activeColor}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-2">
                      <div
                        className="
                          h-7 flex-1 rounded-lg
                          border border-slate-200
                        "
                        style={{
                          backgroundColor: activeColor,
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => setCustomColor("")}
                        className={`
                          rounded-lg px-3 py-2
                          text-[11px] font-semibold
                          ${mutedText}
                          hover:bg-slate-500/10
                        `}
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  {/* SIDEBAR SCHEME */}

                  <div className="mt-8">

                    <p
                      className={`
                        mb-5 text-sm font-bold
                        uppercase tracking-wide
                        ${mutedText}
                      `}
                    >
                      Sidebar Color Scheme
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      {sidebarOptions.map((option) => {
                        const selected =
                          sidebarScheme === option.name;

                        return (
                          <button
                            type="button"
                            key={option.name}
                            onClick={() =>
                              setSidebarScheme(option.name)
                            }
                            className={`
                              relative flex h-[103px]
                              flex-col justify-end
                              rounded-xl border-2
                              p-3 text-left
                              transition hover:scale-[1.01]
                              ${
                                selected
                                  ? "border-[#24AEBA]"
                                  : "border-transparent"
                              }
                            `}
                            style={{
                              background:
                                option.name === "primary"
                                  ? activeColor
                                  : option.background,
                              color: option.text,
                            }}
                          >
                            {selected && (
                              <span
                                className="
                                  absolute right-3 top-3
                                  grid h-5 w-5
                                  place-items-center
                                  rounded-full bg-white
                                  text-[#24AEBA]
                                "
                              >
                                <Check size={13} />
                              </span>
                            )}

                            <span className="flex items-center gap-2 text-sm font-bold">
                              <span
                                className="
                                  h-3.5 w-3.5 rounded-full
                                  border-2 border-white
                                  bg-white/30
                                "
                              />

                              {option.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className={`
                        mt-4 flex items-start gap-2
                        text-xs leading-5 ${mutedText}
                      `}
                    >
                      <Info size={16} className="mt-0.5 shrink-0" />

                      <p>
                        Sidebar color selection will update the
                        actual sidebar immediately.
                      </p>
                    </div>
                  </div>

                  {/* DARK MODE */}

                  <div
                    className={`
                      mt-7 rounded-xl border
                      p-4 ${borderColor} ${cardBg}
                    `}
                  >
                    <div className="flex items-center justify-between">

                      <div className="flex items-center gap-3">
                        <div
                          className="
                            grid h-10 w-10
                            place-items-center rounded-xl
                          "
                          style={{
                            backgroundColor: `${activeColor}20`,
                            color: activeColor,
                          }}
                        >
                          {isDark ? (
                            <Moon size={20} />
                          ) : (
                            <Sun size={20} />
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-bold">
                            Dark Mode
                          </p>

                          <p className={`mt-1 text-[11px] ${mutedText}`}>
                            Switch between light and dark
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setDarkMode(!darkMode)}
                        className={`
                          relative h-6 w-11
                          rounded-full transition
                          ${isDark ? "" : "bg-slate-300"}
                        `}
                        style={
                          isDark
                            ? { backgroundColor: activeColor }
                            : {}
                        }
                        aria-label="Toggle dark mode"
                      >
                        <span
                          className={`
                            absolute top-1 h-4 w-4
                            rounded-full bg-white
                            shadow transition-all
                            ${isDark ? "left-6" : "left-1"}
                          `}
                        />
                      </button>
                    </div>
                  </div>
                </>
              )}

              {/* ================= LAYOUT TAB ================= */}

              {activeTab === "layout" && (
                <>
                  <p
                    className={`
                      mb-5 text-sm font-bold
                      uppercase tracking-wide
                      ${mutedText}
                    `}
                  >
                    Layout Preferences
                  </p>

                  {/* SIDEBAR BEHAVIOR */}

                  <div
                    className={`
                      rounded-xl border
                      p-4 ${borderColor} ${cardBg}
                    `}
                  >
                    <div className="flex items-center gap-3">

                      <div
                        className="
                          grid h-10 w-10
                          place-items-center rounded-xl
                        "
                        style={{
                          backgroundColor: `${activeColor}20`,
                          color: activeColor,
                        }}
                      >
                        <PanelLeft size={20} />
                      </div>

                      <div>
                        <p className="text-sm font-bold">
                          Sidebar Behavior
                        </p>

                        <p className={`mt-1 text-xs ${mutedText}`}>
                          Expand and collapse using the menu button
                        </p>
                      </div>
                    </div>

                    <div
                      className={`
                        mt-4 rounded-lg p-3 text-xs
                        ${isDark ? "bg-slate-700" : "bg-slate-50"}
                      `}
                    >
                      <div className="flex items-center gap-2">
                        <Check
                          size={15}
                          style={{ color: activeColor }}
                        />

                        Expand when menu button is clicked
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        <Check
                          size={15}
                          style={{ color: activeColor }}
                        />

                        Collapse when menu button is clicked again
                      </div>
                    </div>
                  </div>

                  {/* RESPONSIVE WORKSPACE */}

                  <div
                    className={`
                      mt-4 rounded-xl border
                      p-4 ${borderColor} ${cardBg}
                    `}
                  >
                    <p className="text-sm font-bold">
                      Responsive Workspace
                    </p>

                    <p className={`mt-1 text-xs ${mutedText}`}>
                      Admin dashboard adjusts to desktop and mobile screens.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* ================= DRAWER FOOTER ================= */}

            <div
              className={`
                shrink-0 border-t
                px-5 pb-5 pt-4
                ${borderColor}
              `}
            >
              <div
                className={`
                  mb-3 flex items-center
                  justify-center gap-2
                  text-xs ${mutedText}
                `}
              >
                <Info size={15} />
                Changes are saved automatically
              </div>

              <button
                type="button"
                onClick={closeAll}
                className="
                  h-10 w-full rounded-lg
                  text-sm font-bold text-white
                  shadow-sm transition hover:brightness-95
                "
                style={{
                  backgroundColor: activeColor,
                }}
              >
                Done
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
