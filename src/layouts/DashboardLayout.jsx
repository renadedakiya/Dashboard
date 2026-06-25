import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useDashboard } from "../context/DashboardContext";
import "../styles/dashboard.css";

function DashboardLayout() {
  const { theme } = useDashboard();

  return (
    <div className={`dashboard-wrapper ${theme}-theme`}>
      <div className="dashboard">
        <Sidebar />

        <div className="main-content">
          <Header />

          <div className="page-content">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;