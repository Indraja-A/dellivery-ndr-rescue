
import { ArrowRight, Bot, Phone, UserRound, X } from "lucide-react";
import MessageTimeline from "./MessageTimeline";

export default function ConversationDrawer({
  conversation = null,
  detail = null,
  onClose = () => {},
  onTakeOver = () => {},
  takingOver = false,
  humanTakeoverActive = false,
}) {
  if (!conversation && !detail) return null;

  const current = detail || conversation;
  const messages = current?.messages || [];
  const customer = current?.customer || {};

  const takeoverDisabled =
    takingOver ||
    humanTakeoverActive ||
    current?.status === "resolved";

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="conversation-drawer"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="drawer-header">
          <div>
            <span className="drawer-eyebrow">CONVERSATION DETAILS</span>
            <h2>{current?.conversationId || current?.id || "Conversation"}</h2>
          </div>

          <button
            className="icon-button"
            onClick={onClose}
            aria-label="Close conversation"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          <section className="drawer-section">
            <h3>Shipment information</h3>

            <div className="detail-grid">
              <div>
                <span>AWB number</span>
                <strong>{current?.awb || "—"}</strong>
              </div>

              <div>
                <span>Brand</span>
                <strong>{current?.brand || "—"}</strong>
              </div>

              <div>
                <span>Status</span>
                <strong>{current?.status || "Unknown"}</strong>
              </div>

              <div>
                <span>Reason</span>
                <strong>{current?.reason || "—"}</strong>
              </div>
            </div>
          </section>

          <section className="drawer-section">
            <h3>Customer information</h3>

            <div className="customer-detail">
              <UserRound size={19} />
              <span>{customer.name || current?.customerName || "Customer"}</span>
            </div>

            {(customer.phone || current?.phone) && (
              <div className="customer-detail">
                <Phone size={18} />
                <span>Contact information available</span>
              </div>
            )}
          </section>

          <section className="drawer-section">
            <div className="section-title-row">
              <h3>Message history</h3>
              <Bot size={19} />
            </div>

            <MessageTimeline messages={messages} />
          </section>
        </div>

        <div className="drawer-footer">
          <button
            className="takeover-button"
            onClick={onTakeOver}
            disabled={takeoverDisabled}
          >
            {takingOver
              ? "Processing..."
              : humanTakeoverActive
                ? "Human takeover active"
                : current?.status === "resolved"
                  ? "Conversation resolved"
                  : "Take over conversation"}

            {!takingOver && !humanTakeoverActive && (
              <ArrowRight size={17} />
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
