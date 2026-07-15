import mongoose from "mongoose";

const { Schema } = mongoose;

const ReviewReplySchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  comment: {
    type: String,
    required: [true, "Reply text is required"],
    trim: true,
    maxlength: [500, "Reply cannot exceed 500 characters"]
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ReviewSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: [true, "Target Product is required"],
      index: true
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Review Author User is required"],
      index: true
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
      index: true
    },
    comment: {
      type: String,
      required: [true, "Review comment description is required"],
      trim: true,
      maxlength: [1000, "Comment cannot exceed 1000 characters"]
    },
    images: [
      {
        type: String // Cloudinary secure URLs of review pictures
      }
    ],
    isVerifiedPurchase: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Spam", "Rejected"],
      default: "Pending", // Moderation approval workflow required
      index: true
    },
    replies: [ReviewReplySchema],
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

// Compound index to ensure a single user can only submit one review per product
ReviewSchema.index({ product: 1, user: 1 }, { unique: true });

// Soft delete pre-filter hook
ReviewSchema.pre(/^find/, function (next) {
  this.find({ isDeleted: { $ne: true } });
  next();
});

export const Review = mongoose.model("Review", ReviewSchema);
export default Review;
