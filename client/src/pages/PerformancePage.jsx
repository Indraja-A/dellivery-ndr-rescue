
import { Activity, CheckCircle2, Clock3, Truck } from "lucide-react";

export default function PerformancePage({ metrics = {}, loading = false, rescueRate = "0%" }) {
  const stats = [
    { label: "Rescue rate", value: rescueRate, icon: Activity },
    { label: "Shipments rescued", value: metrics.rescued ?? 0, icon: Truck },
    { label: "Conversations resolved", value: metrics.resolved ?? 0, icon: CheckCircle2 },
    { label: "Average resolution", value: `${metrics.averageResolutionMinutes ?? 0} min`, icon: Clock3 },
  ];

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">ANALYTICS</p>
          <h1>Performance</h1>
          <p className="page-subtitle">Review delivery rescue and resolution performance.</p>
        </div>
      </section>

      <section className="metrics-grid">
        {stats.map(({ label, value, icon: Icon }) => (
          <article className="metric-card" key={label}>
            <div className="metric-top">
              <div className="metric-icon blue"><Icon size={20} /></div>
              <span className="metric-period">All time</span>
            </div>
            <div className="metric-value">{loading ? "—" : value}</div>
            <div className="metric-label">{label}</div>
          </article>
        ))}
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h3>Delivery recovery summary</h3>
            <p>Current figures from operations metrics</p>
          </div>
        </div>
        <div className="health-row">
          <strong>Total shipments</strong>
          <span className="health-value">{loading ? "—" : metrics.totalShipments ?? 0}</span>
        </div>
        <div className="health-row">
          <strong>Customers contacted</strong>
          <span className="health-value">{loading ? "—" : metrics.contacted ?? 0}</span>
        </div>
        <div className="health-row">
          <strong>Escalated conversations</strong>
          <span className="health-value">{loading ? "—" : metrics.escalated ?? 0}</span>
        </div>
        <div className="health-row">
          <strong>Return to origin (RTO)</strong>
          <span className="health-value">{loading ? "—" : metrics.rto ?? 0}</span>
        </div>
      </section>
    </>
  );
}
