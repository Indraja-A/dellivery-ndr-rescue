
import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    conversationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shipment",
      required: true,
      index: true,
    },

    awb: {
      type: String,
      required: true,
      index: true,
    },

    brand: {
      type: String,
      required: true,
    },

    reasonCode: {
      type: String,
      required: true,
    },

    language: {
      type: String,
      enum: ["en", "hi", "hinglish", "ta"],
      default: "en",
    },

    status: {
      type: String,
      enum: [
        "active",
        "resolved",
        "escalated",
        "closed",
        "opted_out",
      ],
      default: "active",
      index: true,
    },

    outcome: {
      type: String,
      default: null,
    },

    outcomeDetails: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    reminderSent: {
      type: Boolean,
      default: false,
    },

    humanTakeover: {
      type: Boolean,
      default: false,
    },

    startedAt: {
      type: Date,
      default: Date.now,
    },

    resolvedAt: Date,

    lastMessageAt: Date,
  },
  {
    timestamps: true,
  }
);

conversationSchema.index({ status: 1, lastMessageAt: -1 });

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

export default Conversation;
