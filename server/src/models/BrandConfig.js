
import mongoose from "mongoose";

const brandConfigSchema = new mongoose.Schema(
  {
    brandName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },

    displayName: {
      type: String,
      trim: true,
    },

    supportedLanguages: {
      type: [String],
      enum: ["en", "hi", "hinglish", "ta"],
      default: ["en", "hi", "hinglish", "ta"],
    },

    defaultLanguage: {
      type: String,
      enum: ["en", "hi", "hinglish", "ta"],
      default: "en",
    },

    tone: {
      type: String,
      enum: ["friendly", "professional", "casual"],
      default: "friendly",
    },

    allowPrepaidSwitch: {
      type: Boolean,
      default: true,
    },

    allowAddressUpdate: {
      type: Boolean,
      default: true,
    },

    allowReschedule: {
      type: Boolean,
      default: true,
    },

    maxRescheduleDays: {
      type: Number,
      default: 3,
      min: 1,
      max: 3,
    },

    allowSundayDelivery: {
      type: Boolean,
      default: false,
    },

    deliverySlots: {
      type: [String],
      default: ["morning", "afternoon", "evening"],
    },

    reminderEnabled: {
      type: Boolean,
      default: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const BrandConfig = mongoose.model(
  "BrandConfig",
  brandConfigSchema
);

export default BrandConfig;
