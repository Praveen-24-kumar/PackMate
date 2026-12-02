import React, { useState } from "react";
import AdminHeader from "../components/admin/AdminHeader";
import AdminSidebar from "../components/admin/AdminSidebar";
import { Outlet } from "react-router-dom";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [themeColor, setThemeColor] = useState(
    localStorage.getItem("packmate_theme_color") || "orange"
  );

  const [customColor, setCustomColor] = useState(
    localStorage.getItem("packmate_custom_color") || ""
  );

  const [sidebarScheme, setSidebarScheme] = useState(
    localStorage.getItem("packmate_sidebar_scheme") || "default"
  );

  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("packmate_dark_mode") === "true"
  );

  React.useEffect(() => {
    localStorage.setItem("packmate_theme_color", themeColor);
  }, [themeColor]);

  React.useEffect(() => {
    localStorage.setItem("packmate_custom_color", customColor);
  }, [customColor]);

  React.useEffect(() => {
    localStorage.setItem("packmate_sidebar_scheme", sidebarScheme);
  }, [sidebarScheme]);

  React.useEffect(() => {
    localStorage.setItem("packmate_dark_mode", String(darkMode));
  }, [darkMode]);

  const activeColor =
    customColor ||
    {
      purple: "#6956E8",
      blue: "#2478F2",
      orange: "#F0783C",
      green: "#24AEBA",
      red: "#ED5366",
    }[themeColor] ||
    "#F0783C";

  return (
    <div
      className={`min-h-screen ${
        darkMode ? "bg-slate-950 text-white" : "bg-[#F1F5F9] text-slate-800"
      }`}
    >
      {/* HEADER - FULL WIDTH TOP */}
      <AdminHeader
        onMenuClick={() => setSidebarOpen((prev) => !prev)}
        themeColor={themeColor}
        setThemeColor={setThemeColor}
        customColor={customColor}
        setCustomColor={setCustomColor}
        sidebarScheme={sidebarScheme}
        setSidebarScheme={setSidebarScheme}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      {/* SIDEBAR - HEADER KE NICHE */}
      <AdminSidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        themeColor={themeColor}
        customColor={customColor}
        sidebarScheme={sidebarScheme}
        darkMode={darkMode}
      />

      {/* PAGE CONTENT */}
      <main
        className={`min-h-[calc(100vh-76px)] transition-all duration-300 ${
          sidebarOpen ? "lg:ml-[270px]" : "lg:ml-[82px]"
        }`}
      >
        <div className="p-4 sm:p-5 lg:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}