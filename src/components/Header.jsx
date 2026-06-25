import { useState, useRef, useEffect } from "react";
import { useDashboard } from "../context/DashboardContext";
import renaAvatar from "../assets/rena_avatar.png";
import "../styles/dashboard.css";

function Header() {
  const {
    searchQuery,
    setSearchQuery,
    theme,
    toggleTheme,
    notifications,
    markAllNotificationsRead,
    clearNotification,
  } = useDashboard();

  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  // Handle click outside notification dropdown to close it
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getNotifIcon = (type) => {
    switch (type) {
      case "order":
        return "🛒";
      case "warning":
        return "⚠️";
      case "user":
        return "👤";
      default:
        return "⚙️";
    }
  };

  return (
    <header className="header">
      <div className="header-search">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Search products, users, or metrics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="search-clear" onClick={() => setSearchQuery("")}>
            ×
          </button>
        )}
      </div>

      <div className="header-actions">
        {/* Theme Toggle Button */}
        <button
          className="theme-toggle-btn"
          onClick={toggleTheme}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? (
            <span className="toggle-icon">☀️</span>
          ) : (
            <span className="toggle-icon">🌙</span>
          )}
        </button>

        {/* Notifications Button & Dropdown */}
        <div className="notifications-container" ref={dropdownRef}>
          <button
            className="notifications-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            title="Notifications"
          >
            <span className="bell-icon">🔔</span>
            {unreadCount > 0 && (
              <span className="notifications-badge">{unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown">
              <div className="notif-header">
                <h3>Notifications</h3>
                {unreadCount > 0 && (
                  <button onClick={markAllNotificationsRead} className="mark-read-btn">
                    Mark all read
                  </button>
                )}
              </div>

              <div className="notif-list">
                {notifications.length === 0 ? (
                  <div className="notif-empty">No notifications</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`notif-item ${n.unread ? "unread" : ""}`}
                    >
                      <span className="notif-type-icon">{getNotifIcon(n.type)}</span>
                      <div className="notif-body">
                        <p className="notif-text">{n.text}</p>
                        <span className="notif-time">{n.time}</span>
                      </div>
                      <button
                        className="notif-close-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearNotification(n.id);
                        }}
                        title="Dismiss"
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile */}
        <div className="user-profile">
          <div className="user-avatar-wrapper">
            <img
              src={renaAvatar}
              alt="User profile"
              className="profile-img"
            />
            <span className="user-status-dot online"></span>
          </div>
          <div className="user-meta">
            <span className="user-name">Rena Dedakiya</span>
            <span className="user-role">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;