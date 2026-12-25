
import { Bell, Menu } from "lucide-react";

export default function Topbar({
  title = "Overview",
  onOpenMenu = () => {},
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu"
          onClick={onOpenMenu}
          aria-label="Open menu"
        >
          <Menu />
        </button>

        <div className="breadcrumb">
          Workspace <span>/</span> <strong>{title}</strong>
        </div>
      </div>

      <div className="topbar-actions">
        <div className="system-status">
          <span className="status-dot" />
          System operational
        </div>

        <button className="icon-button" aria-label="Notifications">
          <Bell size={19} />
        </button>

        <div className="top-avatar">OP</div>
      </div>
    </header>
  );
}
