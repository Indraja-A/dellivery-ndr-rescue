
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock3,
  MessageSquare,
  Package,
  RefreshCw,
  ShieldCheck,
  Truck,
  XCircle,
} from "lucide-react";

export default function OverviewPage({
  metrics = {},
  loading = false,
  rescueRate = "0%",
}) {
  const cards = [
    { label: "Total Shipments", value: metrics.totalShipments ?? 0, icon: Package, color: "blue" },
    { label: "Contacted", value: metrics.contacted ?? 0, icon: MessageSquare, color: "purple" },
    { label: "Resolved", value: metrics.resolved ?? 0, icon: CheckCircle2, color: "green" },
    { label: "Rescued", value: metrics.rescued ?? 0, icon: Truck, color: "orange" },
    { label: "Rescue Rate", value: rescueRate, icon: Activity, color: "teal" },
    { label: "Escalated", value: metrics.escalated ?? 0, icon: AlertCircle, color: "red" },
    { label: "Opted Out", value: metrics.optedOut ?? 0, icon: XCircle, color: "gray" },
    { label: "RTO", value: metrics.rto ?? 0, icon: RefreshCw, color: "pink" },
  ];

  return (
    <>
      <section className="metrics-grid">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <article className="metric-card" key={label}>
            <div className="metric-top">
              <div className={`metric-icon ${color}`}>
                <Icon size={20} />
              </div>
                <span className="metric-period">All time</span>
            </div>
            <div className="metric-value">
              {loading ? "—" : value}
            </div>
            <div className="metric-label">{label}</div>
          </article>
        ))}
      </section>

      <section className="insights-grid">
        <article className="panel performance-panel">
          <div className="panel-heading">
            <div>
              <h3>Rescue performance</h3>
              <p>Current operational summary</p>
            </div>
            <span className="live-label"><span /> LIVE DATA</span>
          </div>

          <div className="performance-content">
            <div className="performance-stat">
              <div className="performance-ring">
                <div className="ring-inner">
                  <strong>{loading ? "—" : rescueRate}</strong>
                  <span>Rescue rate</span>
                </div>
              </div>
            </div>

            <div className="performance-details">
              <div>
                <span className="legend-dot rescued-dot" />
                <span>Rescued shipments</span>
                <strong>{metrics.rescued ?? 0}</strong>
              </div>
              <div>
                <span className="legend-dot resolved-dot" />
                <span>Resolved conversations</span>
                <strong>{metrics.resolved ?? 0}</strong>
              </div>
              <div>
                <span className="legend-dot escalated-dot" />
                <span>Escalated conversations</span>
                <strong>{metrics.escalated ?? 0}</strong>
              </div>
            </div>
          </div>
        </article>

        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Operational health</h3>
              <p>Platform status</p>
            </div>
            <span className="healthy-badge">
              <CheckCircle2 size={14} /> Healthy
            </span>
          </div>

          <div className="health-row">
            <div className="health-icon"><Activity size={18} /></div>
            <div><strong>API service</strong><span>Backend connection</span></div>
            <span className="health-value">Connected</span>
          </div>

          <div className="health-row">
            <div className="health-icon"><Package size={18} /></div>
            <div><strong>Shipment data</strong><span>Operations database</span></div>
            <span className="health-value">Available</span>
          </div>

          <div className="health-row">
            <div className="health-icon"><Clock3 size={18} /></div>
            <div><strong>Avg. resolution</strong><span>Resolution duration</span></div>
            <span className="health-value">
              {metrics.averageResolutionMinutes ?? 0} min
            </span>
          </div>

          <div className="health-row">
            <div className="health-icon"><ShieldCheck size={18} /></div>
            <div><strong>Rescue monitoring</strong><span>Operations overview</span></div>
            <span className="health-value">Enabled</span>
          </div>
        </article>
      </section>
    </>
  );
}
