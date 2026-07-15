import mongoose from "mongoose";

const { Schema } = mongoose;

const ProductSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: [200, "Name cannot exceed 200 characters"]
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    sku: {
      type: String,
      required: [true, "Base SKU is required"],
      unique: true,
      trim: true,
      index: true
    },
    barcode: {
      type: String,
      unique: true,
      sparse: true // Allows nulls to be skipped in uniqueness checks
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Brand reference is required"]
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category reference is required"]
    },
    subcategory: {
      type: Schema.Types.ObjectId,
      ref: "Subcategory",
      required: [true, "Subcategory reference is required"]
    },
    collectionRef: {
      type: Schema.Types.ObjectId,
      ref: "Collection",
      default: null
    },
    description: {
      type: String,
      required: [true, "Product description is required"]
    },
    shortDescription: {
      type: String,
      trim: true,
      maxlength: [300, "Short description cannot exceed 300 characters"]
    },
    highlights: [
      {
        type: String,
        trim: true
      }
    ],
    specifications: {
      type: Map,
      of: String // Key-value specifications map (e.g. Lining: Silk, Button: Horn)
    },
    materials: {
      type: String,
      trim: true
    },
    careInstructions: {
      type: String,
      trim: true
    },
    washInstructions: {
      type: String,
      trim: true
    },
    seo: {
      title: { type: String, trim: true },
      description: { type: String, trim: true },
      keywords: [{ type: String, trim: true }],
      metaImage: { type: String }
    },
    searchKeywords: [
      {
        type: String,
        trim: true,
        index: true
      }
    ],
    tags: [
      {
        type: String,
        trim: true
      }
    ],
    // Marketing & Collection placement tags
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isRecommended: { type: Boolean, default: false },
    isEditorsPick: { type: Boolean, default: false },
    isExclusive: { type: Boolean, default: false },
    isLimitedEdition: { type: Boolean, default: false },
    price: {
      type: Number,
      min: 0,
      default: 350
    },
    salePrice: {
      type: Number,
      min: 0,
      default: null
    },
    status: {
      type: String,
      enum: ["Draft", "Active", "Scheduled", "Inactive"],
      default: "Draft"
    },
    publishSchedule: {
      type: Date,
      default: null
    },
    // Media URLs
    images: [
      {
        type: String,
        required: true
      }
    ],
    video: {
      type: String,
      default: null
    },
    isDeleted: {
      type: Boolean,
      default: false
    },
    deletedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Compound index for optimal category-brand searching & listing
ProductSchema.index({ category: 1, brand: 1, status: 1 });
ProductSchema.index({ createdAt: -1 });

// Soft delete query pre-filter hook
ProductSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

export const Product = mongoose.model("Product", ProductSchema);
export default Product;
