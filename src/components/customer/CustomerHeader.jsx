
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  Menu,
  UserRound,
  ChevronDown,
  Settings,
  LogOut,
} from "lucide-react";

export default function CustomerHeader({
  customer,
  customerName,
  onMenuClick,
  onLogout,
}) {
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();

  const initials = customerName
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("") || "C";

  const email =
    customer?.email ||
    customer?.Email ||
    "Welcome to your account";

  return (
    <header className="fixed left-0 right-0 top-0 z-50 h-[72px] border-b border-gray-200 bg-white shadow-sm">
      <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">

        {/* LEFT: LOGO */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-100 lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu size={21} />
          </button>

          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F0783C] text-white shadow-sm">
              <ShoppingBag size={21} />
            </div>

            <div className="text-left">
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900">
                Pack<span className="text-[#F0783C]">Mate</span>
              </h1>
              <p className="-mt-1 text-[10px] font-medium tracking-wider text-gray-400">
                CUSTOMER ACCOUNT
              </p>
            </div>
          </button>
        </div>

        {/* CENTER: SEARCH */}
        <div className="mx-4 hidden max-w-md flex-1 md:block">
          <div className="relative">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              placeholder="Search products, orders..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-[#f8f9fb] pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#F0783C] focus:bg-white"
            />
          </div>
        </div>

        {/* RIGHT: SHOP + PROFILE */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-orange-50 hover:text-[#F0783C] sm:flex"
          >
            <ShoppingBag size={17} />
            Continue Shopping
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-100"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-[#E66A2E]">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-[130px] truncate text-xs font-bold text-gray-800">
                  {customerName}
                </p>
                <p className="text-[10px] text-gray-400">My Account</p>
              </div>

              <ChevronDown
                size={15}
                className={`hidden text-gray-400 transition sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileOpen(false)}
                />

                <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-xl border border-gray-100 bg-white shadow-xl">
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-gray-800">
                      {customerName}
                    </p>
                    <p className="truncate text-xs text-gray-400">
                      {email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/account/profile");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-600 hover:bg-orange-50 hover:text-[#F0783C]"
                  >
                    <UserRound size={17} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate("/account/settings");
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-600 hover:bg-orange-50 hover:text-[#F0783C]"
                  >
                    <Settings size={17} />
                    Account Settings
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-50"
                  >
                    <LogOut size={17} />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
