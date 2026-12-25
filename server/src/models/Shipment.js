
import mongoose from "mongoose";

const shipmentSchema = new mongoose.Schema(
  {
    ndrId: {
      type: String,
      required: true,
      unique: true,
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
      index: true,
    },

    reasonCode: {
      type: String,
      required: true,
      index: true,
    },

    courierRemark: String,
    attemptNo: Number,
    attemptedAt: Date,

    paymentMode: {
      type: String,
      enum: ["COD", "PREPAID"],
      default: "COD",
    },

    codAmount: Number,

    customer: {
      name: String,
      phone: String,
      preferredLanguage: String,
    },

    address: {
      line1: String,
      city: String,
      pincode: String,
      landmark: String,
    },

    items: [
      {
        sku: String,
        name: String,
        qty: Number,
      },
    ],

    status: {
      type: String,
      enum: [
        "open",
        "contacted",
        "resolved",
        "escalated",
        "rto",
        "opted_out",
      ],
      default: "open",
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

    timeline: [
      {
        event: String,
        description: String,
        idempotencyKey: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    lastContactedAt: Date,
    resolvedAt: Date,
  },
  {
    timestamps: true,
  }
);

shipmentSchema.index({ status: 1, createdAt: -1 });
shipmentSchema.index({ brand: 1, reasonCode: 1 });

const Shipment = mongoose.model("Shipment", shipmentSchema);

export default Shipment;
