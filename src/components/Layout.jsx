
import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Heart,
  UserRound,
  Menu,
  X,
  ChevronDown,
  Package,
  Truck,
  ArrowRight,
  Mail,
  Phone,
  Clock,
} from "lucide-react";
import { useSelector } from "react-redux";
import { categories } from "../data/products";

export default function Layout() {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const navigate = useNavigate();

  const cartCount = useSelector((s) =>
    s.cart.items.reduce((a, i) => a + i.quantity, 0)
  );

  const wishCount = useSelector((s) => s.wishlist.items.length);

  const submit = (e) => {
    e.preventDefault();

    if (search.trim()) {
      navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
      setOpen(false);
    }
  };

  const closeMenu = () => setOpen(false);

  return (
    <>
      {/* TOP ANNOUNCEMENT BAR */}
      <div className="bg-slate-900 px-4 py-2.5 text-center text-[11px] font-semibold tracking-wide text-white sm:text-xs">
        <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 sm:gap-x-4">
          <span className="flex items-center gap-1.5">
            <Package size={14} className="text-orange-400" />
            Bulk pricing available
          </span>

          <span className="hidden text-slate-500 sm:inline">•</span>

          <span>GST invoices</span>

          <span className="hidden text-slate-500 sm:inline">•</span>

          <span className="flex items-center gap-1.5">
            <Truck size={14} className="text-orange-400" />
            PAN-India shipping
          </span>

          <span className="hidden text-slate-500 sm:inline">•</span>

          <span>Custom printed packaging</span>
        </div>
      </div>

      {/* MAIN HEADER */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white shadow-sm">

        <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-4 sm:px-6 lg:px-10">

          {/* BRAND */}
          <Link
            to="/"
            onClick={closeMenu}
            className="flex shrink-0 items-center gap-2.5"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-600 text-2xl font-black text-white shadow-lg shadow-orange-600/20">
              P
            </span>

            <span className="text-2xl font-black tracking-tight text-slate-900">
              Pack<span className="text-orange-600">Mate</span>
            </span>
          </Link>

          {/* SEARCH */}
          <form
            onSubmit={submit}
            className="mx-auto hidden max-w-2xl flex-1 items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition focus-within:border-orange-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-500/10 md:flex"
          >
            <Search size={19} className="ml-4 shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courier bags, bubble wrap, tape, labels..."
              className="w-full bg-transparent px-3 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            <button
              type="submit"
              className="m-1 rounded-lg bg-orange-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-orange-700"
            >
              Search
            </button>
          </form>

          {/* DESKTOP NAVIGATION */}
          <nav className="ml-auto hidden items-center gap-5 lg:flex">

            <Link
              to="/bulk-order"
              className="whitespace-nowrap text-sm font-bold text-slate-600 transition hover:text-orange-600"
            >
              Bulk Orders
            </Link>

            <Link
              to="/custom-packaging"
              className="whitespace-nowrap text-sm font-bold text-slate-600 transition hover:text-orange-600"
            >
              Custom Print
            </Link>

            <Link
              to="/track-order"
              className="whitespace-nowrap text-sm font-bold text-slate-600 transition hover:text-orange-600"
            >
              Track
            </Link>

            <Link
              to="/login"
              aria-label="Login"
              className="text-slate-600 transition hover:text-orange-600"
            >
              <UserRound size={21} />
            </Link>

            {/* WISHLIST */}
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative text-slate-600 transition hover:text-orange-600"
            >
              <Heart size={21} />

              {wishCount > 0 && (
                <span className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold text-white">
                  {wishCount}
                </span>
              )}
            </Link>

            {/* CART */}
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative text-slate-600 transition hover:text-orange-600"
            >
              <ShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-2.5 -top-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

          </nav>

          {/* MOBILE ACTIONS */}
          <div className="ml-auto flex items-center gap-4 lg:hidden">

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative text-slate-700"
            >
              <Heart size={21} />

              {wishCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[9px] font-bold text-white">
                  {wishCount}
                </span>
              )}
            </Link>

            <Link
              to="/cart"
              aria-label="Cart"
              className="relative text-slate-700"
            >
              <ShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[9px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-800 transition hover:bg-orange-50 hover:text-orange-600"
            >
              {open ? <X size={23} /> : <Menu size={23} />}
            </button>

          </div>

        </div>

        {/* MOBILE SEARCH */}
        <div className="px-4 pb-4 md:hidden">
          <form
            onSubmit={submit}
            className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
          >
            <Search size={18} className="ml-3 shrink-0 text-slate-400" />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search packaging products..."
              className="w-full bg-transparent px-3 py-3 text-sm outline-none"
            />

            <button
              type="submit"
              className="bg-orange-600 px-4 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              Search
            </button>
          </form>
        </div>

        {/* MOBILE MENU */}
        {open && (
          <div className="border-t border-slate-100 bg-white px-4 py-5 shadow-lg lg:hidden">

            <div className="flex flex-col gap-1">

              {[
                { label: "Bulk Orders", path: "/bulk-order" },
                { label: "Custom Packaging", path: "/custom-packaging" },
                { label: "Track Order", path: "/track-order" },
                { label: "Wishlist", path: "/wishlist" },
                { label: "Shopping Cart", path: "/cart" },
                { label: "My Account / Login", path: "/login" },
              ].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={closeMenu}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-orange-50 hover:text-orange-600"
                >
                  {item.label}
                  <ArrowRight size={16} />
                </Link>
              ))}

            </div>

          </div>
        )}

      </header>

      {/* CATEGORY NAVIGATION */}
      <div className="hidden border-b border-slate-100 bg-white lg:block">

        <div className="mx-auto flex max-w-[1440px] items-center gap-7 overflow-x-auto px-10 py-3">

          <Link
            to="/shop"
            className="flex shrink-0 items-center gap-2 text-sm font-extrabold text-orange-600"
          >
            All Packaging
            <ChevronDown size={16} />
          </Link>

          {categories.slice(0, 7).map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.id}`}
              className="shrink-0 whitespace-nowrap text-sm font-semibold text-slate-600 transition hover:text-orange-600"
            >
              {c.name}
            </Link>
          ))}

        </div>

      </div>

      {/* PAGE CONTENT */}
      <main className="min-h-[60vh]">
        <Outlet />
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-300">

        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-5 py-14 sm:grid-cols-2 sm:px-8 lg:grid-cols-4 lg:px-10">

          {/* BRAND INFO */}
          <div>

            <Link to="/" className="mb-5 inline-flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-600 text-2xl font-black text-white">
                P
              </span>

              <span className="text-2xl font-black text-white">
                Pack<span className="text-orange-500">Mate</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-slate-400">
              Reliable packaging materials for e-commerce sellers,
              warehouses and growing businesses.
            </p>

          </div>

          {/* SHOP LINKS */}
          <div>
            <h4 className="mb-5 text-base font-extrabold text-white">
              Shop
            </h4>

            <div className="flex flex-col gap-3 text-sm">

              <Link to="/category/courier" className="transition hover:text-orange-500">
                Courier Bags
              </Link>

              <Link to="/category/bubble" className="transition hover:text-orange-500">
                Bubble Wrap
              </Link>

              <Link to="/category/tape" className="transition hover:text-orange-500">
                Packaging Tape
              </Link>

              <Link to="/category/labels" className="transition hover:text-orange-500">
                Labels
              </Link>

            </div>
          </div>

          {/* BUSINESS LINKS */}
          <div>
            <h4 className="mb-5 text-base font-extrabold text-white">
              Business
            </h4>

            <div className="flex flex-col gap-3 text-sm">

              <Link to="/bulk-order" className="transition hover:text-orange-500">
                Bulk Orders
              </Link>

              <Link to="/quotation" className="transition hover:text-orange-500">
                Get a Quote
              </Link>

              <Link to="/custom-packaging" className="transition hover:text-orange-500">
                Custom Packaging
              </Link>

              <Link to="/track-order" className="transition hover:text-orange-500">
                Track Order
              </Link>

            </div>
          </div>

          {/* SUPPORT */}
          <div>
            <h4 className="mb-5 text-base font-extrabold text-white">
              Support
            </h4>

            <div className="flex flex-col gap-4 text-sm">

              <a
                href="mailto:support@packmate.example"
                className="flex items-center gap-3 transition hover:text-orange-500"
              >
                <Mail size={17} className="text-orange-500" />
                support@packmate.example
              </a>

              <a
                href="tel:+919999999999"
                className="flex items-center gap-3 transition hover:text-orange-500"
              >
                <Phone size={17} className="text-orange-500" />
                +91 99999 99999
              </a>

              <div className="flex items-center gap-3 text-slate-400">
                <Clock size={17} className="text-orange-500" />
                Mon–Sat, 9 AM–7 PM
              </div>

            </div>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-slate-800 px-5 py-5 text-center text-xs text-slate-500">
          © 2026 PackMate Packaging. All rights reserved.
        </div>

      </footer>
    </>
  );
}
