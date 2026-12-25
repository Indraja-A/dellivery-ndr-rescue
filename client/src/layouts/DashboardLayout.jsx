
import {
  Activity,
  ChevronDown,
  LayoutDashboard,
  MessageSquare,
  Settings,
  ShieldCheck,
  Truck,
  Users,
  XCircle,
} from "lucide-react";

import Topbar from "./Topbar";

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "Conversations", icon: MessageSquare },
      { label: "Performance", icon: Activity },
    ],
  },
  {
    section: "MANAGEMENT",
    items: [
      { label: "Team", icon: Users },
      { label: "Compliance", icon: ShieldCheck },
      { label: "Settings", icon: Settings },
    ],
  },
];

export default function DashboardLayout({
  children,
  activePage = "Overview",
  onNavigate = () => {},
  conversationCount = 0,
  mobileMenu = false,
  setMobileMenu = () => {},
}) {
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Truck size={23} />
          </div>

          <div>
            <h2>
              Dellivery<span>NDR</span>
            </h2>
            <p>RESCUE PLATFORM</p>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <XCircle />
          </button>
        </div>

        {navigation.map((group) => (
          <div key={group.section}>
            <div className={`workspace-label ${group.section === "MANAGEMENT" ? "second-label" : ""}`}>
              {group.section}
            </div>

            <nav className="side-nav">
              {group.items.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  className={`nav-item ${activePage === label ? "active" : ""}`}
                  onClick={() => {
                    onNavigate(label);
                    setMobileMenu(false);
                  }}
                >
                  <Icon size={19} />
                  {label}

                  {label === "Conversations" && (
                    <span className="nav-count">{conversationCount}</span>
                  )}
                </button>
              ))}
            </nav>
          </div>
        ))}

        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon">
              <ShieldCheck size={20} />
            </div>
            <strong>Rescue operations</strong>
            <p>
              Monitor delivery exceptions and customer conversations.
            </p>
          </div>

          <div className="user-profile">
            <div className="avatar">OP</div>
            <div className="user-info">
              <strong>Operations Team</strong>
              <span>Administrator</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-content">
        <Topbar
          title={activePage}
          onOpenMenu={() => setMobileMenu(true)}
        />

        <div className="page-content">
          {children}

          <footer className="footer">
            <span>© 2026 Dellivery NDR Rescue</span>
            <span>Built for smarter delivery recovery</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
