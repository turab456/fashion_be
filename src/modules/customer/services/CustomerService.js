import CustomerRepository from "../repositories/CustomerRepository.js";
import ProductRepository from "../../product/repositories/ProductRepository.js";
import AppError from "../../../utils/AppError.js";

export class CustomerService {
  async getProfile(userId) {
    const profile = await CustomerRepository.findProfile(userId);
    if (!profile) throw new AppError("Customer profile not found", 404);
    return profile;
  }

  async updateProfile(userId, data) {
    // Whitelist profile keys to prevent modifying roles or credentials directly
    const whitelistedKeys = ["name", "phone"];
    const updatePayload = {};

    whitelistedKeys.forEach((key) => {
      if (data[key] !== undefined) {
        updatePayload[key] = data[key];
      }
    });

    return await CustomerRepository.updateProfile(userId, updatePayload);
  }

  async addAddress(userId, addressData) {
    const profile = await CustomerRepository.findProfile(userId);
    if (!profile) throw new AppError("Customer profile not found", 404);

    // If first address, auto-set as default
    if (profile.addresses.length === 0) {
      addressData.isDefault = true;
    }

    // Reset others if this is declared default
    if (addressData.isDefault) {
      await CustomerRepository.resetDefaultAddresses(userId);
    }

    const updatedUser = await CustomerRepository.addAddress(userId, addressData);
    return updatedUser.addresses;
  }

  async updateAddress(userId, addressId, addressData) {
    const profile = await CustomerRepository.findProfile(userId);
    if (!profile) throw new AppError("Customer profile not found", 404);

    const addressExists = profile.addresses.some((a) => a._id.toString() === addressId.toString());
    if (!addressExists) throw new AppError("Address not found", 404);

    if (addressData.isDefault) {
      await CustomerRepository.resetDefaultAddresses(userId, addressId);
    }

    const updatedUser = await CustomerRepository.updateAddress(userId, addressId, addressData);
    return updatedUser.addresses;
  }

  async deleteAddress(userId, addressId) {
    const profile = await CustomerRepository.findProfile(userId);
    if (!profile) throw new AppError("Customer profile not found", 404);

    const targetAddress = profile.addresses.find((a) => a._id.toString() === addressId.toString());
    if (!targetAddress) throw new AppError("Address not found", 404);

    const updatedUser = await CustomerRepository.deleteAddress(userId, addressId);

    // If deleted address was default and other addresses exist, set the first one as default
    if (targetAddress.isDefault && updatedUser.addresses.length > 0) {
      const firstAddrId = updatedUser.addresses[0]._id;
      await CustomerRepository.resetDefaultAddresses(userId, firstAddrId);
      const reFetched = await CustomerRepository.findProfile(userId);
      return reFetched.addresses;
    }

    return updatedUser.addresses;
  }

  async toggleWishlist(userId, productId) {
    const product = await ProductRepository.findProductById(productId);
    if (!product || product.status !== "Active") {
      throw new AppError("Product is invalid or inactive", 400);
    }

    return await CustomerRepository.toggleWishlistItem(userId, productId);
  }

  async addRecentlyViewed(userId, productId) {
    const product = await ProductRepository.findProductById(productId);
    if (!product || product.status !== "Active") {
      throw new AppError("Product is invalid or inactive", 400);
    }

    await CustomerRepository.pushRecentlyViewed(userId, productId);
  }

  // ── ADMIN METHODS ──────────────────────────────────
  async getAllCustomers() {
    return await CustomerRepository.findAllCustomers();
  }

  async getCustomerById(id) {
    const customer = await CustomerRepository.findProfile(id);
    if (!customer) throw new AppError("Customer not found", 404);
    return customer;
  }

  async toggleBlock(userId, blocked) {
    const user = await CustomerRepository.setBlocked(userId, blocked);
    if (!user) throw new AppError("Customer not found", 404);
    return user;
  }
}

export default new CustomerService();
