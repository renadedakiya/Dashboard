import { useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import Loader from "../components/Loader";
import "../styles/dashboard.css";

function Users() {
  const { users, loading, error, searchQuery, updateUserRole, updateUserStatus } = useDashboard();
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <span className="error-icon">⚠️</span>
          <h2>Error Loading Directory</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  // Filter Users
  const filteredUsers = users.filter((user) => {
    const matchesRole = roleFilter === "all" || user.role === roleFilter;
    const matchesStatus = statusFilter === "all" || user.status === statusFilter;
    
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      searchQuery === "" ||
      user.name.toLowerCase().includes(query) ||
      user.username.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      user.phone.toLowerCase().includes(query) ||
      (user.company && user.company.name.toLowerCase().includes(query)) ||
      (user.address && user.address.city.toLowerCase().includes(query));

    return matchesRole && matchesStatus && matchesSearch;
  });

  return (
    <div className="users-page">
      {/* Page Header */}
      <div className="page-header-row">
        <div>
          <span className="page-subtitle">Administrative Control</span>
          <h1 className="page-title">Directory Management</h1>
          <p className="page-description">
            Monitor accounts, review system roles, check activity statuses, and update user configurations.
          </p>
        </div>
        <div className="directory-stats">
          <div className="dir-stat-box">
            <span className="stat-num">{users.length}</span>
            <span className="stat-lbl">Total Members</span>
          </div>
          <div className="dir-stat-box">
            <span className="stat-num">{users.filter(u => u.status === "Active").length}</span>
            <span className="stat-lbl">Active Now</span>
          </div>
        </div>
      </div>

      {/* Directory Filters */}
      <div className="toolbar-card users-toolbar">
        <div className="filter-group-row">
          <div className="select-wrapper">
            <label>Role</label>
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All Roles</option>
              <option value="Admin">Administrator</option>
              <option value="Manager">Manager</option>
              <option value="Member">Member</option>
            </select>
          </div>

          <div className="select-wrapper">
            <label>Status</label>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Idle">Idle</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
        </div>

        <span className="results-count">{filteredUsers.length} Users Listed</span>
      </div>

      {/* Users Directory Table */}
      {filteredUsers.length === 0 ? (
        <div className="empty-state-card">
          <span className="empty-state-icon">👥</span>
          <h3>No Users Found</h3>
          <p>No user records matched your filters. Double-check your search parameters or reset filter selections.</p>
          <button className="btn-secondary" onClick={() => { setRoleFilter("all"); setStatusFilter("all"); }}>
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="table-card">
          <div className="table-responsive">
            <table className="directory-table">
              <thead>
                <tr>
                  <th>User Details</th>
                  <th>Contact Info</th>
                  <th>Location</th>
                  <th>System Role</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="directory-row"
                    onClick={() => setSelectedUser(user)}
                  >
                    <td>
                      <div className="user-info-cell">
                        <div className="avatar-container">
                          <img src={user.avatar} alt={user.name} className="user-avatar" />
                        </div>
                        <div className="name-box">
                          <span className="user-fullname">{user.name}</span>
                          <span className="user-username">@{user.username}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="contact-box">
                        <span className="user-email-cell">✉️ {user.email}</span>
                        <span className="user-phone-cell">📞 {user.phone}</span>
                      </div>
                    </td>
                    <td>
                      <span className="user-location-badge">
                        📍 {user.address?.city || "Unknown City"}
                      </span>
                    </td>
                    <td>
                      <span className={`role-badge role-${user.role.toLowerCase()}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span className={`status-indicator status-${user.status.toLowerCase()}`}>
                        <span className="status-dot"></span>
                        {user.status}
                      </span>
                    </td>
                    <td className="text-right" onClick={(e) => e.stopPropagation()}>
                      <button className="btn-table-action" onClick={() => setSelectedUser(user)}>
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* User Details Drawer / Modal */}
      {selectedUser && (
        <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="modal-content user-drawer-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedUser(null)}>
              ×
            </button>
            
            <div className="drawer-header">
              <div className="drawer-avatar-wrapper">
                <img src={selectedUser.avatar} alt={selectedUser.name} className="drawer-avatar" />
                <span className={`drawer-status-badge status-${selectedUser.status.toLowerCase()}`}></span>
              </div>
              <h2>{selectedUser.name}</h2>
              <p className="drawer-handle">@{selectedUser.username} | Account ID: #{selectedUser.id}</p>
            </div>

            <div className="drawer-body">
              {/* Account Configurations */}
              <div className="drawer-section settings-section">
                <h3>System Controls</h3>
                <div className="settings-grid">
                  <div className="settings-control">
                    <label>Assigned Role</label>
                    <select
                      value={selectedUser.role}
                      onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                    >
                      <option value="Admin">Admin</option>
                      <option value="Manager">Manager</option>
                      <option value="Member">Member</option>
                    </select>
                  </div>

                  <div className="settings-control">
                    <label>Account Status</label>
                    <select
                      value={selectedUser.status}
                      onChange={(e) => updateUserStatus(selectedUser.id, e.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Idle">Idle</option>
                      <option value="Suspended">Suspended</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Personal Information */}
              <div className="drawer-section">
                <h3>Contact Information</h3>
                <div className="info-list">
                  <div className="info-item">
                    <span className="info-label">Email Address</span>
                    <span className="info-val">{selectedUser.email}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Phone Number</span>
                    <span className="info-val">{selectedUser.phone}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Personal Website</span>
                    <span className="info-val">
                      <a href={`http://${selectedUser.website}`} target="_blank" rel="noreferrer">
                        {selectedUser.website}
                      </a>
                    </span>
                  </div>
                </div>
              </div>

              {/* Office Details */}
              <div className="drawer-section">
                <h3>Employment Details</h3>
                <div className="info-list">
                  <div className="info-item">
                    <span className="info-label">Company Name</span>
                    <span className="info-val">{selectedUser.company?.name || "Independent"}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Business Catchphrase</span>
                    <span className="info-val-italic">"{selectedUser.company?.catchPhrase || "N/A"}"</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Joined Directory</span>
                    <span className="info-val">{selectedUser.joinedDate}</span>
                  </div>
                </div>
              </div>

              {/* Address Details */}
              <div className="drawer-section">
                <h3>Office Location</h3>
                <div className="info-list">
                  <div className="info-item">
                    <span className="info-label">Street Address</span>
                    <span className="info-val">
                      {selectedUser.address?.street}, {selectedUser.address?.suite}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">City / ZIP Code</span>
                    <span className="info-val">
                      {selectedUser.address?.city} - {selectedUser.address?.zipcode}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="drawer-footer">
              <button className="btn-primary" onClick={() => setSelectedUser(null)}>
                Done Editing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;