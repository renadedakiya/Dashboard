import "../styles/dashboard.css";

function Card({ title, value, icon, trend, trendLabel, color }) {
  const isPositive = trend && trend.startsWith("+");
  const isNegative = trend && trend.startsWith("-");

  return (
    <div className={`card card-${color || "indigo"}`}>
      <div className="card-glass-glow"></div>
      <div className="card-top-row">
        <div className="card-icon-container">{icon}</div>
        {trend && (
          <div className={`card-trend-badge ${isPositive ? "positive" : isNegative ? "negative" : "neutral"}`}>
            {isPositive ? "↗" : isNegative ? "↘" : "•"} {trend}
          </div>
        )}
      </div>

      <div className="card-info">
        <h4 className="card-title">{title}</h4>
        <h2 className="card-value">{value}</h2>
        {trendLabel && <span className="card-trend-label">{trendLabel}</span>}
      </div>
    </div>
  );
}

export default Card;