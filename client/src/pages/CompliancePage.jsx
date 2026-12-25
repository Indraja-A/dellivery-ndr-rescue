
import { ShieldCheck, XCircle, RefreshCw } from "lucide-react";

export default function CompliancePage({ metrics = {}, loading = false }) {
  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">POLICY & PRIVACY</p>
          <h1>Compliance</h1>
          <p className="page-subtitle">Monitor customer opt-outs and delivery outcomes.</p>
        </div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <div className="metric-icon gray"><XCircle /></div>
          <div className="metric-value">{loading ? "—" : metrics.optedOut ?? 0}</div>
          <div className="metric-label">Customer opt-outs</div>
        </article>

        <article className="metric-card">
          <div className="metric-icon pink"><RefreshCw /></div>
          <div className="metric-value">{loading ? "—" : metrics.rto ?? 0}</div>
          <div className="metric-label">Return to origin</div>
        </article>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h3><ShieldCheck size={19} /> Customer communication compliance</h3>
            <p>Important operating principles</p>
          </div>
        </div>

        <div className="health-row">
          <div>
            <strong>STOP / opt-out requests</strong>
            <span>Respect customer requests to stop communication.</span>
          </div>
          <span className="health-value">Required</span>
        </div>

        <div className="health-row">
          <div>
            <strong>Customer data protection</strong>
            <span>Mask sensitive customer information in operations views.</span>
          </div>
          <span className="health-value">Required</span>
        </div>

        <div className="health-row">
          <div>
            <strong>Human escalation</strong>
            <span>Escalate conversations that require human support.</span>
          </div>
          <span className="health-value">Enabled</span>
        </div>
      </section>
    </>
  );
}
