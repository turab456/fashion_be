import mongoose from "mongoose";

const trafficSchema = new mongoose.Schema(
  {
    ip: {
      type: String,
      required: true
    },
    country: {
      type: String,
      default: "Unknown"
    },
    region: {
      type: String,
      default: "Unknown"
    },
    city: {
      type: String,
      default: "Unknown"
    },
    device: {
      type: String,
      enum: ["Desktop", "Mobile", "Tablet"],
      default: "Desktop"
    },
    path: {
      type: String,
      required: true
    },
    referrer: {
      type: String,
      default: ""
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Indexing for faster aggregation queries
trafficSchema.index({ createdAt: -1 });
trafficSchema.index({ country: 1, region: 1 });

export const Traffic = mongoose.model("Traffic", trafficSchema);
