
import { UserRound, Users } from "lucide-react";

export default function TeamPage({
  conversations = [],
  onOpenConversation = () => {},
}) {
  const escalated = conversations.filter(
    (item) => String(item.status || "").toLowerCase() === "escalated"
  );

  const takenOver = conversations.filter((item) => item.humanTakeover);

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">MANAGEMENT</p>
          <h1>Team Management</h1>
          <p className="page-subtitle">Monitor human-assisted customer support.</p>
        </div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <div className="metric-icon blue"><Users /></div>
          <div className="metric-value">{escalated.length}</div>
          <div className="metric-label">Escalated conversations</div>
        </article>
        <article className="metric-card">
          <div className="metric-icon green"><UserRound /></div>
          <div className="metric-value">{takenOver.length}</div>
          <div className="metric-label">Human takeovers</div>
        </article>
      </section>

      <section className="panel conversations-panel">
        <div className="panel-heading">
          <div>
            <h3>Escalated conversations</h3>
            <p>Conversations requiring human attention</p>
          </div>
          <span className="record-count">{escalated.length} records</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>AWB</th>
                <th>BRAND</th>
                <th>REASON</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {escalated.length === 0 ? (
                <tr><td colSpan="5" className="empty-state">No escalated conversations.</td></tr>
              ) : (
                escalated.map((item, index) => (
                  <tr key={item.conversationId || item._id || index}>
                    <td>{item.awb || "—"}</td>
                    <td>{item.brand || "—"}</td>
                    <td>{item.reason || "—"}</td>
                    <td><span className="status-badge escalated">{item.status}</span></td>
                    <td>
                      <button className="view-button" onClick={() => onOpenConversation(item)}>
                        View details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
