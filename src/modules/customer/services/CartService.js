import CartRepository from "../repositories/CartRepository.js";
import ProductVariant from "../../product/models/ProductVariant.js";
import AppError from "../../../utils/AppError.js";

export class CartService {
  async getCart(userId) {
    let cart = await CartRepository.findCartByUserId(userId);
    if (!cart) {
      cart = await CartRepository.updateCart(userId, []);
    }
    return cart;
  }

  async syncCart(userId, clientItems) {
    const validatedItems = [];

    for (const item of clientItems) {
      const variant = await ProductVariant.findOne({ _id: item.variant, isDeleted: false, status: "Active" });
      if (!variant) {
        // Skip invalid/deleted variants silently to prevent breaking checkout
        continue;
      }

      // Check stock availability
      const quantity = Math.min(item.quantity, variant.stock);
      if (quantity > 0) {
        validatedItems.push({
          variant: item.variant,
          quantity
        });
      }
    }

    return await CartRepository.updateCart(userId, validatedItems);
  }

  async addItemToCart(userId, variantId, quantity = 1) {
    const variant = await ProductVariant.findOne({ _id: variantId, isDeleted: false, status: "Active" });
    if (!variant) throw new AppError("Product variant not found or inactive", 404);

    const cart = await this.getCart(userId);
    const existingIndex = cart.items.findIndex(item => item.variant._id.toString() === variantId.toString());

    let newItems = [...cart.items].map(item => ({
      variant: item.variant._id,
      quantity: item.quantity
    }));

    if (existingIndex > -1) {
      // Update quantity, checking stock bounds
      const requestedQty = newItems[existingIndex].quantity + quantity;
      newItems[existingIndex].quantity = Math.min(requestedQty, variant.stock);
    } else {
      // Add new item up to stock bounds
      const requestedQty = Math.min(quantity, variant.stock);
      if (requestedQty > 0) {
        newItems.push({
          variant: variantId,
          quantity: requestedQty
        });
      }
    }

    return await CartRepository.updateCart(userId, newItems);
  }

  async removeItemFromCart(userId, variantId) {
    const cart = await this.getCart(userId);
    const newItems = cart.items
      .filter(item => item.variant._id.toString() !== variantId.toString())
      .map(item => ({
        variant: item.variant._id,
        quantity: item.quantity
      }));

    return await CartRepository.updateCart(userId, newItems);
  }
}

export default new CartService();
