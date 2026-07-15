import User from "../models/User.js";
import RefreshToken from "../models/RefreshToken.js";

export class AuthRepository {
  async createUser(userData) {
    return await User.create(userData);
  }

  async findUserByEmail(email) {
    // Explicitly select the password field for credential verification
    return await User.findOne({ email }).select("+password");
  }

  async findUserById(id) {
    return await User.findById(id);
  }

  async updateUserPassword(userId, hashedPassword) {
    return await User.findByIdAndUpdate(
      userId,
      { password: hashedPassword },
      { new: true }
    );
  }

  async saveRefreshToken(userId, token, expiresAt) {
    return await RefreshToken.create({
      user: userId,
      token,
      expiresAt
    });
  }

  async findRefreshToken(token) {
    return await RefreshToken.findOne({ token }).populate("user");
  }

  async deleteRefreshToken(token) {
    return await RefreshToken.findOneAndDelete({ token });
  }

  async deleteAllUserRefreshTokens(userId) {
    return await RefreshToken.deleteMany({ user: userId });
  }

  async saveUserResetToken(userId, hashedToken, expiresAt) {
    return await User.findByIdAndUpdate(
      userId,
      {
        resetPasswordToken: hashedToken,
        resetPasswordExpire: expiresAt
      },
      { new: true }
    );
  }

  async findUserByResetToken(hashedToken) {
    return await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpire: { $gt: Date.now() }
    });
  }

  async clearUserResetFields(userId) {
    return await User.findByIdAndUpdate(
      userId,
      {
        resetPasswordToken: null,
        resetPasswordExpire: null
      },
      { new: true }
    );
  }
}

export default new AuthRepository();
