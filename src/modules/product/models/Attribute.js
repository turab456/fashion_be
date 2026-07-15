import mongoose from "mongoose";

const { Schema } = mongoose;

const AttributeSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Attribute Name is required"],
      unique: true,
      trim: true,
      maxlength: [100, "Attribute name cannot exceed 100 characters"]
    },
    values: [
      {
        type: String,
        required: true,
        trim: true
      }
    ],
    categories: [
      {
        type: Schema.Types.ObjectId,
        ref: "Category",
        required: [true, "Assigned Category is required"]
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

// Soft delete query pre-filter hook
AttributeSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

export const Attribute = mongoose.model("Attribute", AttributeSchema);
export default Attribute;
