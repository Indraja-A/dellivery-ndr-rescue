
import { Bot, UserRound } from "lucide-react";
import { formatDateTime } from "../../utils/formatters";

export default function MessageTimeline({ messages = [] }) {
  if (!messages.length) {
    return (
      <div className="empty-state">
        No messages available for this conversation.
      </div>
    );
  }

  return (
    <div className="message-timeline">
      {messages.map((message, index) => {
        const sender = String(
          message.sender || message.role || message.type || "system"
        ).toLowerCase();

        const isCustomer =
          sender.includes("customer") || sender === "user";

        const isAgent =
          sender.includes("agent") ||
          sender.includes("assistant") ||
          sender.includes("bot");

        const Icon = isCustomer ? UserRound : Bot;

        return (
          <div
            key={message._id || message.id || index}
            className={`message-item ${
              isCustomer ? "message-customer" : "message-agent"
            }`}
          >
            <div className="message-avatar">
              <Icon size={17} />
            </div>

            <div className="message-body">
              <div className="message-meta">
                <strong>
                  {isCustomer
                    ? "Customer"
                    : isAgent
                      ? "AI Agent"
                      : "System"}
                </strong>

                <span>
                  {formatDateTime(message.createdAt || message.timestamp)}
                </span>
              </div>

              <div className="message-bubble">
                {message.text || message.content || "No message content"}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
