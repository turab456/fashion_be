import mongoose from "mongoose";

const { Schema } = mongoose;

const ProductVariantSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Parent Product reference is required"],
      index: true
    },
    color: {
      type: Schema.Types.ObjectId,
      ref: "Color",
      required: [true, "Color reference is required"]
    },
    size: {
      type: Schema.Types.ObjectId,
      ref: "Size",
      required: [true, "Size reference is required"]
    },
    sku: {
      type: String,
      required: [true, "Variant SKU is required"],
      unique: true,
      trim: true,
      index: true
    },
    barcode: {
      type: String,
      unique: true,
      sparse: true
    },
    prices: {
      mrp: {
        type: Number,
        required: [true, "MRP (Maximum Retail Price) is required"],
        min: 0
      },
      sellingPrice: {
        type: Number,
        required: [true, "Selling Price is required"],
        min: 0
      },
      offerPrice: {
        type: Number,
        default: null,
        min: 0
      },
      costPrice: {
        type: Number,
        required: [true, "Cost Price is required"],
        min: 0
      },
      gstPercentage: {
        type: Number,
        default: 12, // Default GST rate for fashion products (e.g. 12% in standard grids)
        min: 0,
        max: 100
      }
    },
    stock: {
      type: Number,
      required: [true, "Stock level is required"],
      min: [0, "Stock cannot be negative"],
      default: 0
    },
    reservedStock: {
      type: Number,
      min: [0, "Reserved stock cannot be negative"],
      default: 0
    },
    showcase: {
      type: Boolean,
      default: false
    },
    weight: {
      type: Number, // in grams, required for shipping calculators
      required: [true, "Variant weight is required"],
      min: 0
    },
    dimensions: {
      length: { type: Number, default: 0 }, // in cm
      width: { type: Number, default: 0 },
      height: { type: Number, default: 0 }
    },
    images: [
      {
        type: String,
        required: true
      }
    ],
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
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

// Compound index to ensure uniqueness of product + color + size combination
ProductVariantSchema.index(
  { product: 1, color: 1, size: 1 },
  { unique: true, partialFilterExpression: { isDeleted: false } }
);

// Soft delete query pre-filter hook
ProductVariantSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

export const ProductVariant = mongoose.model("ProductVariant", ProductVariantSchema);
export default ProductVariant;
