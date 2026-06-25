import "../styles/dashboard.css";

function Loader() {
  return (
    <div className="loader-overlay">
      <div className="loader-card">
        <div className="loader-spinner-wrapper">
          <div className="loader-spinner"></div>
          <div className="loader-pulse"></div>
        </div>
        <h3 className="loader-title">Loading Dashboard</h3>
        <p className="loader-text">Synchronizing real-time cloud database...</p>
      </div>
    </div>
  );
}

export default Loader;