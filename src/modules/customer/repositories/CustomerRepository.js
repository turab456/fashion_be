import User from "../../auth/models/User.js";

export class CustomerRepository {
  async findProfile(userId) {
    return await User.findById(userId)
      .populate("wishlist")
      .populate("recentlyViewed");
  }

  async updateProfile(userId, profileData) {
    return await User.findByIdAndUpdate(
      userId,
      { $set: profileData },
      { new: true, runValidators: true }
    );
  }

  async addAddress(userId, addressData) {
    return await User.findByIdAndUpdate(
      userId,
      { $push: { addresses: addressData } },
      { new: true, runValidators: true }
    );
  }

  async updateAddress(userId, addressId, addressData) {
    // Uses Mongoose element matching update
    const updatePayload = {};
    for (const [key, value] of Object.entries(addressData)) {
      updatePayload[`addresses.$.${key}`] = value;
    }

    return await User.findOneAndUpdate(
      { _id: userId, "addresses._id": addressId },
      { $set: updatePayload },
      { new: true, runValidators: true }
    );
  }

  async deleteAddress(userId, addressId) {
    return await User.findByIdAndUpdate(
      userId,
      { $pull: { addresses: { _id: addressId } } },
      { new: true }
    );
  }

  async resetDefaultAddresses(userId, exceptAddressId = null) {
    const user = await User.findById(userId);
    if (!user) return;

    user.addresses.forEach((addr) => {
      if (exceptAddressId && addr._id.toString() === exceptAddressId.toString()) {
        addr.isDefault = true;
      } else {
        addr.isDefault = false;
      }
    });

    await user.save();
  }

  async toggleWishlistItem(userId, productId) {
    const user = await User.findById(userId);
    if (!user) return null;

    const index = user.wishlist.indexOf(productId);
    if (index > -1) {
      user.wishlist.splice(index, 1); // remove
    } else {
      user.wishlist.push(productId); // add
    }

    await user.save();
    return user.wishlist;
  }

  async pushRecentlyViewed(userId, productId) {
    const user = await User.findById(userId);
    if (!user) return;

    // Filter out existing occurrence to move it to the front
    const updatedList = user.recentlyViewed.filter((id) => id.toString() !== productId.toString());
    
    // Unshift to front and slice to max 5 items
    updatedList.unshift(productId);
    user.recentlyViewed = updatedList.slice(0, 5);

    await user.save();
  }

  // ── ADMIN METHODS ──────────────────────────────────
  async findAllCustomers() {
    return await User.find({ role: "customer" })
      .select("name email phone isBlocked createdAt addresses wishlist")
      .sort({ createdAt: -1 });
  }

  async setBlocked(userId, blocked) {
    return await User.findByIdAndUpdate(
      userId,
      { $set: { isBlocked: blocked } },
      { new: true }
    ).select("name email isBlocked");
  }
}

export default new CustomerRepository();
