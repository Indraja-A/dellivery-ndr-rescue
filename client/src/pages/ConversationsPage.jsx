
import { useState } from "react";
import { Package, Search, ArrowUpRight, UserRound, XCircle, RotateCcw, Send } from "lucide-react";

export default function ConversationsPage({
  conversations = [],
  filteredConversations,
  loading = false,
  search = "",
  setSearch = () => {},
  filter = "all",
  setFilter = () => {},
  onOpenConversation = () => {},
  selected = null,
  detail = null,
  onClose = () => {},
  onTakeOver = () => {},
  takingOver = false,
  humanTakeoverActive = false,
  onReopen = () => {},
  reopening = false,
  onSendReply = () => {},
  sendingReply = false,
}) {
  const [replyText, setReplyText] = useState("");
  const rows = filteredConversations || conversations;
  const activeStatus = String(detail?.status || selected?.status || "").toLowerCase();
  const isOptedOut = activeStatus === "opted_out";
  const isClosedOrResolved = ["resolved", "closed"].includes(activeStatus);

  return (
    <>
      <section className="welcome-row">
        <div>
          <p className="eyebrow">CUSTOMER SUPPORT</p>
          <h1>Conversations</h1>
          <p className="page-subtitle">
            Monitor and manage non-delivery conversations.
          </p>
        </div>
        <span className="record-count">{rows.length} records</span>
      </section>

      <section className="panel conversations-panel">
        <div className="table-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search AWB, brand, status..."
            />
          </div>

          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
            <option value="escalated">Escalated</option>
            <option value="opted_out">Opted Out</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>SHIPMENT / AWB</th>
                <th>BRAND</th>
                <th>REASON</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="empty-state">Loading conversations...</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan="5" className="empty-state">No conversations found.</td></tr>
              ) : (
                rows.map((item, index) => (
                  <tr key={item.conversationId || item._id || index}>
                    <td>
                      <div className="awb-cell">
                        <div className="awb-icon"><Package size={17} /></div>
                        <div>
                          <strong>{item.awb || "AWB unavailable"}</strong>
                          <span>{item.conversationId || item._id || "Conversation"}</span>
                        </div>
                      </div>
                    </td>
                    <td>{item.brand || "—"}</td>
                    <td>{item.reason || "—"}</td>
                    <td>
                      <span className={`status-badge ${String(item.status || "unknown").toLowerCase()}`}>
                        {item.status || "Unknown"}
                      </span>
                    </td>
                    <td>
                      <button className="view-button" onClick={() => onOpenConversation(item)}>
                        View details <ArrowUpRight size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <div className="drawer-backdrop" onClick={onClose}>
          <aside className="conversation-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <p className="eyebrow">CONVERSATION DETAILS</p>
                <h2>Shipment conversation</h2>
              </div>
              <button className="icon-button" onClick={onClose} aria-label="Close conversation">
                <XCircle />
              </button>
            </div>

            {!detail ? (
              <div className="drawer-loading">Loading conversation...</div>
            ) : (
              <>
                <div className="drawer-shipment">
                  <span>AWB NUMBER</span>
                  <strong>{detail.awb || selected.awb || "—"}</strong>
                  <span className={`status-badge ${String(detail.status || selected.status || "").toLowerCase()}`}>
                    {detail.status || selected.status || "Unknown"}
                  </span>
                </div>

                <div className="drawer-section">
                  <h4>Shipment information</h4>
                  <div className="detail-row"><span>Brand</span><strong>{detail.brand || selected.brand || "—"}</strong></div>
                  <div className="detail-row"><span>Reason</span><strong>{detail.reason || selected.reason || "—"}</strong></div>
                  <div className="detail-row">
                    <span>Conversation ID</span>
                    <strong className="small-id">{detail.conversationId || selected.conversationId || selected._id}</strong>
                  </div>
                </div>

                <div className="drawer-section">
                  <h4>Message timeline</h4>
                  <div className="message-list">
                    {(detail.messages || []).map((message, index) => (
                      <div className={`message-bubble ${String(message.sender || message.role || "").toLowerCase()}`} key={message._id || index}>
                        <span>{message.sender || message.role || "Message"}</span>
                        <p>{message.text || message.content || ""}</p>
                      </div>
                    ))}
                    {(!detail.messages || detail.messages.length === 0) && (
                      <p className="empty-state">No messages available.</p>
                    )}
                  </div>
                </div>

                {humanTakeoverActive && !isOptedOut && (
                  <form
                    className="drawer-section"
                    onSubmit={async (event) => {
                      event.preventDefault();
                      if (!replyText.trim() || sendingReply) return;
                      await onSendReply(replyText);
                      setReplyText("");
                    }}
                    style={{ display: "flex", gap: "8px", marginBottom: "12px" }}
                  >
                    <input
                      value={replyText}
                      onChange={(event) => setReplyText(event.target.value)}
                      placeholder="Write a human agent reply..."
                      style={{ flex: 1, padding: "10px 12px", borderRadius: "8px", border: "1px solid #d0d5dd" }}
                    />
                    <button
                      type="submit"
                      className="view-button"
                      disabled={sendingReply || !replyText.trim()}
                    >
                      <Send size={14} /> {sendingReply ? "Sending..." : "Send"}
                    </button>
                  </form>
                )}

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    className="takeover-button"
                    onClick={onTakeOver}
                    disabled={takingOver || humanTakeoverActive || isOptedOut}
                  >
                    <UserRound size={17} />
                    {takingOver
                      ? "Processing..."
                      : isOptedOut
                        ? "Customer opted out"
                        : humanTakeoverActive
                          ? "Human takeover active"
                          : "Take over conversation"}
                  </button>

                  {isClosedOrResolved && (
                    <button
                      className="view-button"
                      onClick={onReopen}
                      disabled={reopening}
                    >
                      <RotateCcw size={15} />
                      {reopening ? "Reopening..." : "Reopen conversation"}
                    </button>
                  )}
                </div>
              </>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
