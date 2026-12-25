
import { Settings, Server, Database, Bot } from "lucide-react";

export default function SettingsPage() {
  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">CONFIGURATION</p>
          <h1>Settings</h1>
          <p className="page-subtitle">Application and service information.</p>
        </div>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h3><Settings size={19} /> Platform configuration</h3>
            <p>Current application components</p>
          </div>
        </div>

        <div className="health-row">
          <div className="health-icon"><Server size={18} /></div>
          <div><strong>Backend API</strong><span>Node.js and Express</span></div>
          <span className="health-value">Configured</span>
        </div>

        <div className="health-row">
          <div className="health-icon"><Database size={18} /></div>
          <div><strong>Database</strong><span>MongoDB Atlas</span></div>
          <span className="health-value">Configured</span>
        </div>

        <div className="health-row">
          <div className="health-icon"><Bot size={18} /></div>
          <div><strong>AI service</strong><span>OpenAI-powered conversation agent</span></div>
          <span className="health-value">Configured</span>
        </div>
      </section>
    </>
  );
}
