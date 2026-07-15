import mongoose from "mongoose";

const { Schema } = mongoose;

const ProductAttributeValueSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Product reference is required"],
      index: true
    },
    attribute: {
      type: Schema.Types.ObjectId,
      ref: "Attribute",
      required: [true, "Attribute reference is required"],
      index: true
    },
    value: {
      type: String,
      required: [true, "Attribute value is required"],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

// Compound index to ensure uniqueness of product + attribute combination
ProductAttributeValueSchema.index({ product: 1, attribute: 1 }, { unique: true });

export const ProductAttributeValue = mongoose.model("ProductAttributeValue", ProductAttributeValueSchema);
export default ProductAttributeValue;
