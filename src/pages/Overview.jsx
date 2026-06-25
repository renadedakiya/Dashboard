import { useState } from "react";
import { useDashboard } from "../context/DashboardContext";
import Card from "../components/Card";
import Loader from "../components/Loader";
import "../styles/dashboard.css";

function Overview() {
  const { products, users, loading, error, refreshData } = useDashboard();
  const [hoveredLinePoint, setHoveredLinePoint] = useState(null);
  const [hoveredDoughnutSlice, setHoveredDoughnutSlice] = useState(null);
  const [actionStatus, setActionStatus] = useState("");

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="error-container">
        <div className="error-card">
          <span className="error-icon">⚠️</span>
          <h2>Failed to Load Dashboard</h2>
          <p>{error}</p>
          <button className="retry-btn" onClick={refreshData}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // 1. Calculate Real Dynamic Statistics
  // Total Revenue: Mock calculation based on product pricing representing sales volume
  const totalRevenue = products.reduce((acc, curr) => acc + curr.price * 15, 0);
  
  // Avg Rating: Dynamic average rating of all products
  const avgRating = products.length > 0
    ? (products.reduce((acc, curr) => acc + curr.rating.rate, 0) / products.length).toFixed(1)
    : "0.0";

  // 2. SVG Line Chart Settings (Weekly Sales Trend)
  const lineChartData = [
    { day: "Mon", sales: 3200, label: "$3,200" },
    { day: "Tue", sales: 4800, label: "$4,800" },
    { day: "Wed", sales: 4100, label: "$4,100" },
    { day: "Thu", sales: 6900, label: "$6,900" },
    { day: "Fri", sales: 5800, label: "$5,800" },
    { day: "Sat", sales: 8200, label: "$8,200" },
    { day: "Sun", sales: 9500, label: "$9,500" },
  ];

  const svgWidth = 500;
  const svgHeight = 220;
  const padding = 40;
  const chartWidth = svgWidth - padding * 2;
  const chartHeight = svgHeight - padding * 2;

  const maxSales = Math.max(...lineChartData.map((d) => d.sales));
  const minSales = 0;

  // Map data to SVG points
  const points = lineChartData.map((d, index) => {
    const x = padding + (index / (lineChartData.length - 1)) * chartWidth;
    const y = padding + chartHeight - ((d.sales - minSales) / (maxSales - minSales)) * chartHeight;
    return { x, y, ...d };
  });

  // Generate SVG path string (curved line using bezier or straight lines)
  const pathD = points.reduce((acc, p, idx) => {
    return idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, "");

  // Generate Area path (close the path to bottom)
  const areaD = points.length > 0
    ? `${pathD} L ${points[points.length - 1].x} ${svgHeight - padding} L ${points[0].x} ${svgHeight - padding} Z`
    : "";

  // 3. SVG Doughnut Chart Settings (Category Distribution)
  // Group products by category
  const categoriesMap = products.reduce((acc, p) => {
    const cat = p.category;
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const categoryLabels = {
    "electronics": "Electronics",
    "jewelery": "Jewelry",
    "men's clothing": "Men's Apparel",
    "women's clothing": "Women's Apparel"
  };

  const categoryColors = {
    "electronics": "#3b82f6", // blue
    "jewelery": "#f59e0b", // amber
    "men's clothing": "#6366f1", // indigo
    "women's clothing": "#ec4899" // pink
  };

  const doughnutData = Object.keys(categoriesMap).map((cat) => ({
    name: categoryLabels[cat] || cat,
    rawName: cat,
    count: categoriesMap[cat],
    color: categoryColors[cat] || "#8b5cf6",
  }));

  const totalProducts = products.length;
  
  // Draw SVG Doughnut slices
  let cumulativePercent = 0;
  const radius = 60;
  const strokeWidth = 18;
  const cx = 100;
  const cy = 100;
  const circumference = 2 * Math.PI * radius; // ~377

  const doughnutSlices = doughnutData.map((slice) => {
    const percentage = slice.count / totalProducts;
    const strokeLength = percentage * circumference;
    const strokeOffset = circumference - strokeLength + (cumulativePercent * circumference);
    
    // Increment cumulative percentage for next slice
    cumulativePercent -= percentage;

    return {
      ...slice,
      strokeLength,
      strokeOffset,
      percentage: (percentage * 100).toFixed(0),
    };
  });

  const handleTriggerAction = (actionName) => {
    setActionStatus(`Executing: ${actionName}...`);
    setTimeout(() => {
      setActionStatus(`Success: ${actionName} completed.`);
      setTimeout(() => setActionStatus(""), 3000);
    }, 1500);
  };

  // Mock Transactions Data
  const recentTransactions = [
    { id: "TXN-8930", name: "Sarah Jenkins", email: "sarah@example.com", product: "Fjallraven Backpack", amount: "$109.95", date: "Jun 24, 2026", status: "Completed", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah" },
    { id: "TXN-8931", name: "David Chen", email: "david.c@example.com", product: "Slim Fit Jacket", amount: "$55.99", date: "Jun 23, 2026", status: "Pending", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=David" },
    { id: "TXN-8932", name: "Emily Watson", email: "emily@example.com", product: "Solid Gold Ring", amount: "$168.00", date: "Jun 22, 2026", status: "Completed", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Emily" },
    { id: "TXN-8933", name: "Marcus Brody", email: "marcus@example.com", product: "WD External Hard Drive", amount: "$64.00", date: "Jun 20, 2026", status: "Failed", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus" },
    { id: "TXN-8934", name: "Sophia Martinez", email: "sophia@example.com", product: "Cotton Boat Neck Shirt", amount: "$39.90", date: "Jun 19, 2026", status: "Completed", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sophia" },
  ];

  return (
    <div className="overview-page">
      {/* Overview Top Welcome */}
      <div className="overview-hero">
        <div className="hero-text">
          <h1>Dashboard Overview</h1>
          <p>Welcome back, Rena. Here is what is happening with your store today.</p>
        </div>
        <div className="hero-actions">
          {actionStatus && <span className="action-toast">{actionStatus}</span>}
          <button className="btn-secondary" onClick={() => handleTriggerAction("Export CSV Report")}>
            📥 Export Report
          </button>
          <button className="btn-primary" onClick={() => handleTriggerAction("Database Sync")}>
            🔄 Sync System
          </button>
        </div>
      </div>

      {/* Reusable Cards Grid */}
      <div className="cards-grid">
        <Card
          title="Total Revenue"
          value={`$${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          icon="💰"
          trend="+18.4%"
          trendLabel="vs last month"
          color="emerald"
        />
        <Card
          title="Active Products"
          value={products.length}
          icon="📦"
          trend="+4.2%"
          trendLabel="new stock items"
          color="violet"
        />
        <Card
          title="Users Managed"
          value={users.length}
          icon="👥"
          trend="+12.5%"
          trendLabel="new customers"
          color="indigo"
        />
        <Card
          title="Customer Satisfaction"
          value={`⭐ ${avgRating}`}
          icon="❤️"
          trend="+0.3"
          trendLabel="average rating score"
          color="amber"
        />
      </div>

      {/* Visualizations & Analytics Section */}
      <div className="analytics-section">
        {/* Sales Trend Line Chart */}
        <div className="chart-card line-chart-card">
          <div className="chart-header">
            <div>
              <h3>Revenue Performance</h3>
              <p className="chart-subtitle">Weekly store revenue tracking (Mon - Sun)</p>
            </div>
            <div className="chart-legend">
              <span className="legend-dot revenue"></span> Revenue
            </div>
          </div>
          
          <div className="chart-body">
            <svg width="100%" height="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="xMidYMid meet">
              <defs>
                {/* Line Gradient */}
                <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#ec4899" />
                </linearGradient>
                {/* Area Gradient */}
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = padding + ratio * chartHeight;
                const value = Math.round(maxSales - ratio * maxSales);
                return (
                  <g key={idx}>
                    <line
                      x1={padding}
                      y1={y}
                      x2={svgWidth - padding}
                      y2={y}
                      stroke="var(--border)"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padding - 8}
                      y={y + 4}
                      fill="var(--text-muted)"
                      fontSize="10"
                      textAnchor="end"
                    >
                      ${(value / 1000).toFixed(1)}k
                    </text>
                  </g>
                );
              })}

              {/* Chart Line Path Background Area */}
              {areaD && <path d={areaD} fill="url(#areaGrad)" />}

              {/* Chart Line Path */}
              {pathD && (
                <path
                  d={pathD}
                  fill="none"
                  stroke="url(#lineGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Dots */}
              {points.map((p, idx) => (
                <g key={idx}>
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="5"
                    fill="var(--bg-card)"
                    stroke={idx === points.length - 1 ? "#ec4899" : "#6366f1"}
                    strokeWidth="3"
                    className="chart-point"
                    onMouseEnter={() => setHoveredLinePoint(p)}
                    onMouseLeave={() => setHoveredLinePoint(null)}
                  />
                  {/* Axis Label */}
                  <text
                    x={p.x}
                    y={svgHeight - padding + 16}
                    fill="var(--text-muted)"
                    fontSize="11"
                    textAnchor="middle"
                  >
                    {p.day}
                  </text>
                </g>
              ))}
            </svg>

            {/* Custom Interactive Tooltip */}
            {hoveredLinePoint && (
              <div
                className="chart-tooltip"
                style={{
                  left: `${(hoveredLinePoint.x / svgWidth) * 100}%`,
                  top: `${(hoveredLinePoint.y / svgHeight) * 100 - 15}%`,
                }}
              >
                <div className="tooltip-day">{hoveredLinePoint.day} Sales</div>
                <div className="tooltip-value">{hoveredLinePoint.label}</div>
              </div>
            )}
          </div>
        </div>

        {/* Category Doughnut Chart */}
        <div className="chart-card doughnut-chart-card">
          <div className="chart-header">
            <h3>Inventory Share</h3>
            <p className="chart-subtitle">Products distribution by categories</p>
          </div>
          
          <div className="chart-body doughnut-body">
            <div className="doughnut-container">
              <svg width="200" height="200" viewBox="0 0 200 200">
                {doughnutSlices.map((slice, idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r={radius}
                    fill="transparent"
                    stroke={slice.color}
                    strokeWidth={strokeWidth}
                    strokeDasharray={`${slice.strokeLength} ${circumference - slice.strokeLength}`}
                    strokeDashoffset={slice.strokeOffset}
                    transform={`rotate(-90 ${cx} ${cy})`}
                    className="doughnut-slice"
                    onMouseEnter={() => setHoveredDoughnutSlice(slice)}
                    onMouseLeave={() => setHoveredDoughnutSlice(null)}
                  />
                ))}
              </svg>

              {/* Center Text Indicator */}
              <div className="doughnut-center-info">
                {hoveredDoughnutSlice ? (
                  <>
                    <span className="center-value" style={{ color: hoveredDoughnutSlice.color }}>
                      {hoveredDoughnutSlice.percentage}%
                    </span>
                    <span className="center-label">{hoveredDoughnutSlice.name}</span>
                  </>
                ) : (
                  <>
                    <span className="center-value">{totalProducts}</span>
                    <span className="center-label">Total Items</span>
                  </>
                )}
              </div>
            </div>

            {/* Legend Grid */}
            <div className="doughnut-legend">
              {doughnutSlices.map((slice, idx) => (
                <div
                  key={idx}
                  className={`legend-item ${hoveredDoughnutSlice?.rawName === slice.rawName ? "highlighted" : ""}`}
                  onMouseEnter={() => setHoveredDoughnutSlice(slice)}
                  onMouseLeave={() => setHoveredDoughnutSlice(null)}
                >
                  <span className="legend-indicator" style={{ backgroundColor: slice.color }}></span>
                  <span className="legend-text">{slice.name}</span>
                  <span className="legend-count">{slice.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Recent Activity & Top Customers */}
      <div className="overview-bottom-grid">
        {/* Recent Transactions Table */}
        <div className="dashboard-section-card table-section-card">
          <div className="section-card-header">
            <h3>Recent Store Orders</h3>
            <span className="section-card-badge">Live Activity</span>
          </div>
          <div className="table-responsive">
            <table className="overview-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((txn) => (
                  <tr key={txn.id}>
                    <td className="txn-id">{txn.id}</td>
                    <td className="txn-customer">
                      <img src={txn.avatar} alt={txn.name} className="table-avatar" />
                      <div className="customer-info">
                        <span className="customer-name">{txn.name}</span>
                        <span className="customer-email">{txn.email}</span>
                      </div>
                    </td>
                    <td className="txn-product">{txn.product}</td>
                    <td className="txn-amount">{txn.amount}</td>
                    <td className="txn-date">{txn.date}</td>
                    <td>
                      <span className={`status-badge status-${txn.status.toLowerCase()}`}>
                        {txn.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Overview;