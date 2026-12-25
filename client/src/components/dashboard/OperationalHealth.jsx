
import {
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  UserX,
} from "lucide-react";

export default function OperationalHealth({ metrics = {} }) {
  const items = [
    {
      label: "Escalated conversations",
      value: metrics.escalated || 0,
      icon: AlertCircle,
    },
    {
      label: "Customer opt-outs",
      value: metrics.optedOut || 0,
      icon: UserX,
    },
    {
      label: "Return to origin",
      value: metrics.rto || 0,
      icon: ShieldCheck,
    },
  ];

  return (
    <section className="panel operational-panel">
      <div className="panel-heading">
        <div>
          <h3>Operational Overview</h3>
          <p>Current recorded exception metrics</p>
        </div>
        <CheckCircle2 size={20} />
      </div>

      <div className="health-list">
        {items.map(({ label, value, icon: Icon }) => (
          <div className="health-item" key={label}>
            <div className="health-item-left">
              <span className="health-icon">
                <Icon size={18} />
              </span>
              <span>{label}</span>
            </div>

            <strong>{Number(value).toLocaleString("en-IN")}</strong>
          </div>
        ))}
      </div>

      <p className="health-footnote">
        Values are retrieved from the Operations API.
      </p>
    </section>
  );
}
