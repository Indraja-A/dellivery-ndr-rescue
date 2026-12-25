
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Shipment from "../models/Shipment.js";
import BrandConfig from "../models/BrandConfig.js";
import { env } from "../config/env.js";
import { sendReminder } from "./reminder.service.js";

let schedulerRunning = false;

const MINUTE = 60 * 1000;

export async function processPendingReminders() {
  if (schedulerRunning) return;

  schedulerRunning = true;

  try {
    const now = Date.now();

    const conversations = await Conversation.find({
      status: "active",
      humanTakeover: false,
    }).limit(200);

    for (const conversation of conversations) {
      try {
        const brandConfig = await BrandConfig.findOne({
          brandName: conversation.brand,
          isActive: true,
        }).lean();

        if (brandConfig?.reminderEnabled === false) continue;

        const shipment = await Shipment.findById(
          conversation.shipment
        ).lean();

        if (!shipment || shipment.status === "opted_out") continue;

        const lastMessage = await Message.findOne({
          conversation: conversation._id,
          sender: { $in: ["customer", "agent", "human_operator"] },
        }).sort({ createdAt: -1 }).lean();

        if (!lastMessage) continue;

        const lastActivity = lastMessage.createdAt?.getTime?.()
          ?? new Date(lastMessage.createdAt).getTime();

        if (!Number.isFinite(lastActivity)) continue;

        const inactiveMinutes =
          (now - lastActivity) / MINUTE;

        if (!conversation.reminderSent) {
          if (inactiveMinutes >= env.REMINDER_AFTER_MINUTES) {
            await sendReminder(conversation.conversationId);
          }

          continue;
        }

        const reminderMessage = await Message.findOne({
          conversation: conversation._id,
          metadata: { reminder: true },
        }).sort({ createdAt: -1 }).lean();

        if (!reminderMessage) continue;
	const customerReplied = await Message.findOne({
  conversation: conversation._id,
  sender: { $in: ["customer", "human_operator"] },
  createdAt: { $gt: reminderMessage.createdAt },
});

if (customerReplied) continue;

        const minutesAfterReminder =
          (now - new Date(reminderMessage.createdAt).getTime()) / MINUTE;

        if (minutesAfterReminder >= env.ESCALATE_AFTER_MINUTES) {
          const updated = await Conversation.findOneAndUpdate(
            {
              _id: conversation._id,
              status: "active",
              humanTakeover: false,
              reminderSent: true,
            },
            {
              $set: {
                status: "escalated",
                outcome: "no_customer_response",
                resolvedAt: null,
              },
            },
            { new: true }
          );

          if (updated) {
            await Message.create({
              conversation: conversation._id,
              sender: "system",
              text: "Conversation escalated after no customer response to the reminder.",
              language: conversation.language || "en",
              messageType: "system",
              metadata: { escalation: true },
            });
          }
        }
      } catch (error) {
        console.error(
          `Reminder processing failed for ${conversation.conversationId}:`,
          error.message
        );
      }
    }
  } finally {
    schedulerRunning = false;
  }
}

export function startReminderScheduler() {
  console.log("Reminder scheduler started");

  processPendingReminders().catch((error) => {
    console.error("Reminder scheduler error:", error.message);
  });

  return setInterval(() => {
    processPendingReminders().catch((error) => {
      console.error("Reminder scheduler error:", error.message);
    });
  }, MINUTE);
}
