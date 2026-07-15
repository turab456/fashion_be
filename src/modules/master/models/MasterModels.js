import mongoose from "mongoose";

const { Schema } = mongoose;

// Higher-order helper function to generate standard lookup schemas to keep code DRY
const createStandardMasterSchema = (nameUnique = true) => {
  return new Schema(
    {
      name: {
        type: String,
        required: [true, "Name is required"],
        unique: nameUnique,
        trim: true,
        maxlength: [100, "Name cannot exceed 100 characters"]
      },
      slug: {
        type: String,
        required: [true, "Slug is required"],
        unique: true,
        lowercase: true,
        trim: true,
        index: true
      },
      description: {
        type: String,
        trim: true,
        maxlength: [500, "Description cannot exceed 500 characters"],
        default: null
      },
      image: {
        type: String, // Cloudinary secure URL
        default: null
      },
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
};

// Soft delete query interceptor helper
const applySoftDeleteInterceptor = (schema) => {
  schema.pre(/^find/, function (next) {
    this.find({ isDeleted: { $ne: true } });
    next();
  });
};

// ==========================================
// 1. SIMPLE STANDARD LOOKUPS
// ==========================================
const BrandSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(BrandSchema);
export const Brand = mongoose.model("Brand", BrandSchema);

const CategorySchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(CategorySchema);
export const Category = mongoose.model("Category", CategorySchema);

const CollectionSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(CollectionSchema);
export const Collection = mongoose.model("Collection", CollectionSchema);

const SeasonSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(SeasonSchema);
export const Season = mongoose.model("Season", SeasonSchema);

const GenderSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(GenderSchema);
export const Gender = mongoose.model("Gender", GenderSchema);

const OccasionSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(OccasionSchema);
export const Occasion = mongoose.model("Occasion", OccasionSchema);

const MaterialSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(MaterialSchema);
export const Material = mongoose.model("Material", MaterialSchema);

const FabricSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(FabricSchema);
export const Fabric = mongoose.model("Fabric", FabricSchema);

const PatternSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(PatternSchema);
export const Pattern = mongoose.model("Pattern", PatternSchema);

const FitSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(FitSchema);
export const Fit = mongoose.model("Fit", FitSchema);

const SleeveTypeSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(SleeveTypeSchema);
export const SleeveType = mongoose.model("SleeveType", SleeveTypeSchema);

const NeckTypeSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(NeckTypeSchema);
export const NeckType = mongoose.model("NeckType", NeckTypeSchema);

const LengthSchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(LengthSchema);
export const Length = mongoose.model("Length", LengthSchema);

const ColorFamilySchema = createStandardMasterSchema(true);
applySoftDeleteInterceptor(ColorFamilySchema);
export const ColorFamily = mongoose.model("ColorFamily", ColorFamilySchema);


// ==========================================
// 2. SPECIAL CUSTOM LAYOUT SCHEMAS
// ==========================================

// Subcategory (Depends on parent Category)
const SubcategorySchema = new Schema(
  {
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Parent Category is required"],
      index: true
    },
    name: {
      type: String,
      required: [true, "Subcategory Name is required"],
      trim: true
    },
    slug: {
      type: String,
      required: [true, "Slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    description: {
      type: String,
      trim: true
    },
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
applySoftDeleteInterceptor(SubcategorySchema);
// Unique index to ensure subcategory names are distinct within a single category
SubcategorySchema.index({ category: 1, name: 1 }, { unique: true });
export const Subcategory = mongoose.model("Subcategory", SubcategorySchema);

// Color (Contains Hex codes + links to ColorFamily)
const ColorSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Color Name is required"],
      unique: true,
      trim: true
    },
    hex: {
      type: String,
      required: [true, "HEX hexcode is required"],
      unique: true,
      trim: true
    },
    colorFamily: {
      type: Schema.Types.ObjectId,
      ref: "ColorFamily",
      required: [true, "Color Family reference is required"]
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);
applySoftDeleteInterceptor(ColorSchema);
export const Color = mongoose.model("Color", ColorSchema);

// Size (Holds Size measurements codes, e.g. "XS", "S", "M", "L", "38", "40")
const SizeSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Size Code/Name is required"],
      unique: true,
      trim: true
    },
    type: {
      type: String,
      enum: ["Clothing", "Footwear", "Accessory"],
      default: "Clothing"
    },
    sortOrder: {
      type: Number,
      default: 0
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);
applySoftDeleteInterceptor(SizeSchema);
export const Size = mongoose.model("Size", SizeSchema);

// SizeChart (Matches sizes to physical dimensions)
const SizeChartSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Size Chart Name is required"],
      unique: true,
      trim: true
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Assigned Category is required"]
    },
    chart: [
      {
        size: {
          type: Schema.Types.ObjectId,
          ref: "Size",
          required: true
        },
        measurements: {
          chest: String,   // e.g. "32-34 inches" or "81-86 cm"
          waist: String,   // e.g. "25-27 inches"
          hips: String,    // e.g. "35-37 inches"
          length: String   // e.g. "28 inches"
        }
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
    }
  },
  { timestamps: true }
);
applySoftDeleteInterceptor(SizeChartSchema);
export const SizeChart = mongoose.model("SizeChart", SizeChartSchema);

// Tax Rate System (Stores GST percentages by price threshold)
const TaxSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Tax Rule Name is required"],
      unique: true,
      trim: true
    },
    rate: {
      type: Number,
      required: [true, "Default Tax Rate (percentage) is required"],
      min: 0,
      max: 100
    },
    thresholdAmount: {
      type: Number, // Amount threshold (e.g. ₹1000)
      default: 0
    },
    underThresholdRate: {
      type: Number, // e.g. GST is 5% if garment is under ₹1000, 12% if equal/above
      default: 0
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);
applySoftDeleteInterceptor(TaxSchema);
export const Tax = mongoose.model("Tax", TaxSchema);

// ShippingZone (Defines countries covered)
const ShippingZoneSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Shipping Zone Name is required"],
      unique: true,
      trim: true
    },
    countries: [
      {
        type: String, // ISO Country code, e.g., "US", "IN", "CA"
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
    }
  },
  { timestamps: true }
);
applySoftDeleteInterceptor(ShippingZoneSchema);
export const ShippingZone = mongoose.model("ShippingZone", ShippingZoneSchema);

// ShippingMethod (Defined shipping rates inside ShippingZones)
const ShippingMethodSchema = new Schema(
  {
    zone: {
      type: Schema.Types.ObjectId,
      ref: "ShippingZone",
      required: [true, "Shipping Zone reference is required"]
    },
    name: {
      type: String, // e.g., "Standard Express", "Overnight Delivery"
      required: true,
      trim: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    minDays: {
      type: Number,
      required: true,
      min: 0
    },
    maxDays: {
      type: Number,
      required: true,
      min: 0
    },
    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active"
    },
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);
applySoftDeleteInterceptor(ShippingMethodSchema);
export const ShippingMethod = mongoose.model("ShippingMethod", ShippingMethodSchema);

export default {
  Brand,
  Category,
  Collection,
  Season,
  Gender,
  Occasion,
  Material,
  Fabric,
  Pattern,
  Fit,
  SleeveType,
  NeckType,
  Length,
  ColorFamily,
  Subcategory,
  Color,
  Size,
  SizeChart,
  Tax,
  ShippingZone,
  ShippingMethod
};
