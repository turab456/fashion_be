import mongoose from "mongoose";

const { Schema } = mongoose;

const applySoftDelete = (schema) => {
  schema.pre(/^find/, function (next) {
    this.find({ isDeleted: { $ne: true } });
    next();
  });
};

// ==========================================
// 1. HOMEPAGE CMS LAYOUT ENGINE SCHEMA
// ==========================================
const HomepageCMSSchema = new Schema(
  {
    sectionKey: {
      type: String,
      required: [true, "Section key (identifier) is required"],
      unique: true,
      index: true // e.g., "hero-slider", "instagram-gallery", "trending"
    },
    title: { type: String, trim: true },
    subtitle: { type: String, trim: true },
    sortOrder: { type: Number, default: 0 },
    isEnabled: { type: Boolean, default: true, index: true },
    scheduling: {
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null }
    },
    content: {
      items: [
        {
          image: { type: String }, // Image Cloudinary URL
          title: { type: String },
          subtitle: { type: String },
          buttonText: { type: String },
          link: { type: String },  // Target CTA URL (e.g. /shop?category=dresses)
          product: { type: Schema.Types.ObjectId, ref: "Product", default: null },
          collectionRef: { type: Schema.Types.ObjectId, ref: "Collection", default: null }
        }
      ]
    },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);
applySoftDelete(HomepageCMSSchema);
export const HomepageCMS = mongoose.model("HomepageCMS", HomepageCMSSchema);


// ==========================================
// 2. RESPONSIVE BANNER MANAGEMENT SCHEMA
// ==========================================
const BannerSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Banner name is required"],
      trim: true
    },
    position: {
      type: String,
      enum: ["Hero", "Collection", "Category", "Offer", "Festival", "Popup"],
      required: [true, "Banner display position is required"],
      index: true
    },
    // Screen-specific responsive assets
    desktopImage: { type: String, required: [true, "Desktop banner image is required"] },
    tabletImage: { type: String, default: null },
    mobileImage: { type: String, default: null },
    ctaLink: { type: String, trim: true },
    priority: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
      index: true
    },
    scheduling: {
      startDate: { type: Date, default: null },
      endDate: { type: Date, default: null }
    },
    clickCount: {
      type: Number,
      default: 0
    },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);
applySoftDelete(BannerSchema);
export const Banner = mongoose.model("Banner", BannerSchema);


// ==========================================
// 3. EDITORIAL FAQ SCHEMA
// ==========================================
const FAQSchema = new Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["General", "Shipping", "Refunds", "Sizing"],
      default: "General",
      index: true
    },
    sortOrder: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);
applySoftDelete(FAQSchema);
export const FAQ = mongoose.model("FAQ", FAQSchema);


// ==========================================
// 4. CMS PAGES SCHEMA (Lookbooks, Policies)
// ==========================================
const CMSPageSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    content: { type: String, required: true }, // Markdown or rich HTML contents
    seo: {
      title: { type: String },
      description: { type: String },
      keywords: [{ type: String }]
    },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);
applySoftDelete(CMSPageSchema);
export const CMSPage = mongoose.model("CMSPage", CMSPageSchema);

export default {
  HomepageCMS,
  Banner,
  FAQ,
  CMSPage
};
