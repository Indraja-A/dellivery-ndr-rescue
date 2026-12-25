
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true,
      index: true,
    },

    sender: {
      type: String,
      enum: ["customer", "agent", "system", "human_operator"],
      required: true,
    },

    text: {
      type: String,
      required: true,
    },

    language: {
      type: String,
      enum: ["en", "hi", "hinglish", "ta"],
      default: "en",
    },

    messageType: {
      type: String,
      enum: ["text", "system", "action", "human", "reminder"],
      default: "text",
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  }
);

messageSchema.index({ conversation: 1, createdAt: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;
