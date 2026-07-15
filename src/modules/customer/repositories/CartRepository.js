import Cart from "../models/Cart.js";

export class CartRepository {
  async findCartByUserId(userId) {
    return await Cart.findOne({ user: userId }).populate({
      path: "items.variant",
      populate: [
        { path: "product", populate: ["brand", "category"] },
        { path: "color" },
        { path: "size" }
      ]
    });
  }

  async updateCart(userId, items) {
    // Upsert: Find and update user's cart or create a new one if it doesn't exist
    return await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items } },
      { new: true, upsert: true, runValidators: true }
    ).populate({
      path: "items.variant",
      populate: [
        { path: "product" },
        { path: "color" },
        { path: "size" }
      ]
    });
  }

  async deleteCartByUserId(userId) {
    return await Cart.findOneAndDelete({ user: userId });
  }
}

export default new CartRepository();
