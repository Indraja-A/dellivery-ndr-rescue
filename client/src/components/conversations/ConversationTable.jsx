
import { Eye, MessageSquare } from "lucide-react";
import { getConversationId } from "../../utils/conversationHelpers";
import { formatDateTime } from "../../utils/formatters";

export default function ConversationTable({
  conversations = [],
  loading = false,
  onOpenConversation = () => {},
  selected = null,
}) {
  if (loading) {
    return <div className="empty-state">Loading conversations...</div>;
  }

  if (!conversations.length) {
    return (
      <div className="empty-state">
        <MessageSquare size={28} />
        <p>No conversations found.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="conversation-table">
        <thead>
          <tr>
            <th>Conversation</th>
            <th>AWB</th>
            <th>Brand</th>
            <th>Status</th>
            <th>Last activity</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {conversations.map((conversation) => {
            const id = getConversationId(conversation);
            const status = String(conversation.status || "unknown").toLowerCase();

            return (
              <tr
                key={id}
                className={selected?.conversationId === id ? "selected-row" : ""}
              >
                <td>
                  <strong>{id || "—"}</strong>
                </td>

                <td>{conversation.awb || "—"}</td>

                <td>{conversation.brand || "—"}</td>

                <td>
                  <span className={`status-badge status-${status}`}>
                    {status.replaceAll("_", " ")}
                  </span>
                </td>

                <td>
                  {formatDateTime(
                    conversation.updatedAt ||
                    conversation.lastMessageAt ||
                    conversation.createdAt
                  )}
                </td>

                <td>
                  <button
                    className="table-action"
                    onClick={() => onOpenConversation(conversation)}
                    aria-label={`View conversation ${id}`}
                  >
                    <Eye size={17} />
                    View
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
