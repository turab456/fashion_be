import mongoose from "mongoose";

const { Schema } = mongoose;

const CampaignSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Campaign name is required"],
      trim: true
    },
    type: {
      type: String,
      enum: ["popup", "banner", "floating"],
      default: "popup",
      index: true
    },
    status: {
      type: String,
      enum: ["Draft", "Active", "Paused", "Expired"],
      default: "Draft",
      index: true
    },
    priority: {
      type: Number,
      default: 0
    },
    description: {
      type: String,
      trim: true
    },
    content: {
      title: { type: String, trim: true },
      subtitle: { type: String, trim: true },
      promoDescription: { type: String, trim: true },
      productImage: { type: String, default: null },
      productId: { type: Schema.Types.ObjectId, ref: "Product", default: null },
      productName: { type: String, trim: true },
      couponCode: { type: String, trim: true },
      discountLabel: { type: String, trim: true },
      buttonText: { type: String, default: "Shop Now", trim: true },
      redirectUrl: { type: String, trim: true }
    },
    scheduling: {
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null }
    },
    targeting: {
      audience: {
        type: String,
        enum: ["All", "Guest", "Registered"],
        default: "All"
      }
    },
    displayRules: {
      trigger: {
        type: String,
        enum: ["OnLoad", "ExitIntent", "Scroll"],
        default: "OnLoad"
      },
      delaySeconds: {
        type: Number,
        default: 0
      }
    },
    frequency: {
      frequencyType: {
        type: String,
        enum: ["Once", "Session", "Daily", "Always"],
        default: "Session"
      },
      maxImpressions: {
        type: Number,
        default: 0 // 0 means unlimited
      }
    },
    analytics: {
      impressions: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      conversions: { type: Number, default: 0 },
      revenue: { type: Number, default: 0 },
      regions: [
        {
          country: { type: String },
          region: { type: String },
          city: { type: String },
          impressions: { type: Number, default: 0 },
          clicks: { type: Number, default: 0 }
        }
      ]
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

CampaignSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

export const Campaign = mongoose.model("Campaign", CampaignSchema);
