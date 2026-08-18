import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import { Sidebar } from "../components/dashboard/Sidebar";
import { TopNavbar } from "../components/dashboard/TopNavbar";

import "./DashboardLayout.css";

export function DashboardLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] =
    useState(false);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = isSidebarOpen
      ? "hidden"
      : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isSidebarOpen]);

  const handleOpenSidebar = () => {
    setIsSidebarOpen(true);
  };

  const handleCloseSidebar = () => {
    setIsSidebarOpen(false);
  };

  const handleToggleSidebar = () => {
    setIsSidebarCollapsed((currentValue) => !currentValue);
  };

  return (
    <div
      className={`dashboard-layout ${
        isSidebarCollapsed
          ? "dashboard-layout--sidebar-collapsed"
          : ""
      }`}
    >
      <Sidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={handleCloseSidebar}
        onToggleCollapse={handleToggleSidebar}
      />

      {isSidebarOpen && (
        <button
          type="button"
          className="dashboard-layout__overlay"
          aria-label="Close navigation"
          onClick={handleCloseSidebar}
        />
      )}

      <div className="dashboard-layout__workspace">
        <TopNavbar
          onOpenSidebar={handleOpenSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={handleToggleSidebar}
        />

        <main className="dashboard-layout__main">
          <div className="dashboard-layout__content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}