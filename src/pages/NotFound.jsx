
import React from "react";
import { Link } from "react-router-dom";
import {
  Home,
  ShoppingBag,
  ArrowRight,
  Search,
  PackageX,
  Headphones,
} from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f1f3f6] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">

        {/* Top Brand Bar */}
        <div className="flex items-center justify-between px-6 md:px-10 py-5 border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-[#f0783c] flex items-center justify-center">
              <ShoppingBag className="text-white" size={22} />
            </div>
            <span className="text-2xl font-extrabold text-gray-900">
              Pack<span className="text-[#f0783c]">Mate</span>
            </span>
          </Link>

          <Link
            to="/shop"
            className="text-sm font-semibold text-gray-600 hover:text-[#f0783c] transition"
          >
            Continue Shopping
          </Link>
        </div>

        {/* Main Content */}
        <div className="grid md:grid-cols-2 items-center gap-8 px-6 md:px-12 py-12 md:py-16">

          {/* Illustration */}
          <div className="relative flex items-center justify-center order-2 md:order-1">
            <div className="absolute w-64 h-64 md:w-80 md:h-80 rounded-full bg-orange-50" />

            <div className="relative flex flex-col items-center">
              <div className="relative">
                <div className="w-40 h-40 md:w-52 md:h-52 rounded-[32px] bg-orange-100 flex items-center justify-center rotate-[-8deg]">
                  <PackageX
                    size={100}
                    strokeWidth={1.3}
                    className="text-[#f0783c]"
                  />
                </div>

                <div className="absolute -top-5 -right-7 w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center">
                  <Search size={30} className="text-gray-500" />
                </div>

                <div className="absolute -bottom-5 -left-7 w-16 h-16 rounded-2xl bg-white shadow-lg flex items-center justify-center">
                  <span className="text-2xl font-black text-[#f0783c]">?</span>
                </div>
              </div>

              <div className="mt-10 text-[76px] md:text-[100px] leading-none font-black tracking-tight text-gray-900">
                404<span className="text-[#f0783c]">.</span>
              </div>
              <p className="mt-2 text-xs font-bold tracking-[4px] text-gray-400 uppercase">
                Page Not Found
              </p>
            </div>
          </div>

          {/* Text Content */}
          <div className="order-1 md:order-2 text-center md:text-left">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-50 text-[#e96d32] text-xs font-bold mb-5">
              <span className="w-2 h-2 rounded-full bg-[#f0783c]" />
              OOPS! SOMETHING WENT WRONG
            </span>

            <h1 className="text-3xl md:text-5xl font-extrabold text-gray-900 leading-tight">
              Looks like you're
              <span className="block text-[#f0783c] mt-1">
                lost in space!
              </span>
            </h1>

            <p className="text-gray-500 text-sm md:text-base leading-7 mt-5 max-w-md mx-auto md:mx-0">
              The page you're looking for may have been moved, deleted, or
              doesn't exist. Don't worry, let's get you back on track.
            </p>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mt-8 justify-center md:justify-start">
              <Link
                to="/"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#f0783c] text-white text-sm font-bold shadow-md shadow-orange-100 hover:bg-[#e5682e] hover:-translate-y-0.5 transition"
              >
                <Home size={17} />
                Back to Home
              </Link>

              <Link
                to="/shop"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-bold hover:border-[#f0783c] hover:text-[#f0783c] transition"
              >
                <ShoppingBag size={17} />
                Explore Products
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Help */}
            <div className="mt-9 pt-6 border-t border-gray-100 flex items-center gap-3 justify-center md:justify-start">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <Headphones size={19} className="text-gray-600" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-gray-800">
                  Need some help?
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Visit our website and explore PackMate.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="bg-[#fafafa] border-t border-gray-100 px-6 md:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} PackMate. All rights reserved.
          </p>
          <p className="text-xs text-gray-400">
            Smart Packaging. Better Business.
          </p>
        </div>
      </div>
    </div>
  );
}
