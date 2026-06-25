import { NavLink } from "react-router-dom";
import "../styles/dashboard.css";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-avatar">
          <span className="brand-spark">⚡</span>
        </div>
        <div className="brand-info">
          <h2 className="brand-name">Rena's<span>OS</span></h2>
          <span className="brand-tagline">Enterprise Hub</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        <NavLink
          to="/dashboard/overview"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <span className="link-icon">📊</span>
          <span className="link-text">Overview</span>
          <span className="active-dot"></span>
        </NavLink>

        <NavLink
          to="/dashboard/products"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <span className="link-icon">📦</span>
          <span className="link-text">Products</span>
          <span className="active-dot"></span>
        </NavLink>

        <NavLink
          to="/dashboard/users"
          className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
        >
          <span className="link-icon">👥</span>
          <span className="link-text">Users</span>
          <span className="active-dot"></span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="footer-status">
          <span className="status-indicator-pulse"></span>
          <span className="status-text">Cloud Sync Active</span>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
