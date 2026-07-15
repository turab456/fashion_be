import CartService from "../services/CartService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";

export class CartController {
  getCart = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const cart = await CartService.getCart(userId);
    return sendResponse(res, 200, "Cart retrieved successfully", cart);
  });

  syncCart = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { items } = req.body;
    const cart = await CartService.syncCart(userId, items || []);
    return sendResponse(res, 200, "Cart synchronized successfully", cart);
  });

  addItem = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { variantId, quantity } = req.body;
    const cart = await CartService.addItemToCart(userId, variantId, quantity);
    return sendResponse(res, 200, "Item added to cart", cart);
  });

  removeItem = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { variantId } = req.params;
    const cart = await CartService.removeItemFromCart(userId, variantId);
    return sendResponse(res, 200, "Item removed from cart", cart);
  });
}

export default new CartController();
