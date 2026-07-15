import CustomerService from "../services/CustomerService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";

export class CustomerController {
  getProfile = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const profile = await CustomerService.getProfile(userId);
    return sendResponse(res, 200, "Customer profile retrieved successfully", profile);
  });

  updateProfile = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const profile = await CustomerService.updateProfile(userId, req.body);
    return sendResponse(res, 200, "Profile updated successfully", profile);
  });

  addAddress = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const addresses = await CustomerService.addAddress(userId, req.body);
    return sendResponse(res, 201, "Address added successfully", addresses);
  });

  updateAddress = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { addressId } = req.params;
    const addresses = await CustomerService.updateAddress(userId, addressId, req.body);
    return sendResponse(res, 200, "Address updated successfully", addresses);
  });

  deleteAddress = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { addressId } = req.params;
    const addresses = await CustomerService.deleteAddress(userId, addressId);
    return sendResponse(res, 200, "Address deleted successfully", addresses);
  });

  toggleWishlist = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { productId } = req.body;
    const wishlist = await CustomerService.toggleWishlist(userId, productId);
    return sendResponse(res, 200, "Wishlist modified successfully", wishlist);
  });

  addRecentlyViewed = catchAsync(async (req, res) => {
    const userId = req.user.id;
    const { productId } = req.body;
    await CustomerService.addRecentlyViewed(userId, productId);
    return sendResponse(res, 200, "Recently viewed list updated");
  });

  // ── ADMIN ONLY ──────────────────────────────────────────
  getAllCustomers = catchAsync(async (req, res) => {
    const customers = await CustomerService.getAllCustomers();
    return sendResponse(res, 200, "All customers retrieved", customers);
  });

  getCustomerById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const customer = await CustomerService.getCustomerById(id);
    return sendResponse(res, 200, "Customer profile retrieved", customer);
  });

  blockCustomer = catchAsync(async (req, res) => {
    const { id } = req.params;
    const customer = await CustomerService.toggleBlock(id, true);
    return sendResponse(res, 200, "Customer blocked", customer);
  });

  unblockCustomer = catchAsync(async (req, res) => {
    const { id } = req.params;
    const customer = await CustomerService.toggleBlock(id, false);
    return sendResponse(res, 200, "Customer unblocked", customer);
  });
}

export default new CustomerController();
