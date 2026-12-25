
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Package,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";

const icons = {
  shipments: Package,
  contacted: Users,
  resolved: CheckCircle2,
  rescued: ShieldCheck,
  rescueRate: Activity,
  escalated: AlertTriangle,
  optedOut: ShieldCheck,
  rto: Truck,
};

export default function MetricCard({
  title,
  value = 0,
  subtitle,
  icon = "shipments",
  accent = "",
}) {
  const Icon = icons[icon] || Package;

  return (
    <article className={`metric-card ${accent}`}>
      <div className="metric-card-top">
        <span className="metric-title">{title}</span>
        <span className="metric-icon">
          <Icon size={19} />
        </span>
      </div>

      <div className="metric-value">{value}</div>

      {subtitle && <p className="metric-subtitle">{subtitle}</p>}
    </article>
  );
}
