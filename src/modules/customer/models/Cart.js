import mongoose from "mongoose";

const { Schema } = mongoose;

const CartItemSchema = new Schema({
  variant: {
    type: Schema.Types.ObjectId,
    ref: "ProductVariant",
    required: [true, "Product variant is required"]
  },
  quantity: {
    type: Number,
    required: [true, "Quantity is required"],
    min: [1, "Quantity must be at least 1"],
    default: 1
  }
});

const CartSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true
    },
    items: [CartItemSchema]
  },
  {
    timestamps: true
  }
);

export const Cart = mongoose.model("Cart", CartSchema);
export default Cart;
