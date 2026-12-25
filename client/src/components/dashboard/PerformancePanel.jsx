
import { Activity, TrendingUp } from "lucide-react";
import { formatRescueRate } from "../../utils/formatters";

export default function PerformancePanel({ metrics = {} }) {
  const rescued = Number(metrics.rescued || 0);
  const contacted = Number(metrics.contacted || 0);
  const rate = contacted > 0 ? (rescued / contacted) * 100 : 0;

  const circumference = 2 * Math.PI * 44;
  const progress = Math.min(rate, 100);
  const offset = circumference - (progress / 100) * circumference;

  return (
    <section className="panel performance-panel">
      <div className="panel-heading">
        <div>
          <h3>Rescue Performance</h3>
          <p>Shipment recovery overview</p>
        </div>
        <Activity size={20} />
      </div>

      <div className="performance-content">
        <div className="performance-ring">
          <svg viewBox="0 0 110 110">
            <circle
              cx="55"
              cy="55"
              r="44"
              className="ring-track"
            />
            <circle
              cx="55"
              cy="55"
              r="44"
              className="ring-progress"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform="rotate(-90 55 55)"
            />
          </svg>

          <div className="ring-label">
            <strong>{formatRescueRate(rate)}</strong>
            <span>Rescue rate</span>
          </div>
        </div>

        <div className="performance-stats">
          <div>
            <span>Contacted shipments</span>
            <strong>{contacted.toLocaleString("en-IN")}</strong>
          </div>

          <div>
            <span>Rescued shipments</span>
            <strong>{rescued.toLocaleString("en-IN")}</strong>
          </div>

          <div>
            <span>Unrescued after contact</span>
            <strong>{Math.max(contacted - rescued, 0).toLocaleString("en-IN")}</strong>
          </div>
        </div>
      </div>

      <div className="performance-note">
        <TrendingUp size={16} />
        <span>
          Based on rescued shipments divided by contacted shipments.
        </span>
      </div>
    </section>
  );
}
