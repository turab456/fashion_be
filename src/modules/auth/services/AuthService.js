import crypto from "crypto";
import AuthRepository from "../repositories/AuthRepository.js";
import AppError from "../../../utils/AppError.js";
import tokenHelpers from "../../../utils/token.js";
import sendEmail from "../../../utils/email.js";
import bcrypt from "bcrypt";

export class AuthService {
  async register(userData) {
    const { name, email, password, role } = userData;

    // Check if email already exists
    const existingUser = await AuthRepository.findUserByEmail(email);
    if (existingUser) {
      throw new AppError("Email address is already registered", 400);
    }

    // Role check - only allow super_admin if admin registration key matches
    let assignedRole = "customer";
    if (role === "super_admin") {
      const adminKey = process.env.ADMIN_REGISTRATION_KEY || "aura_secret_admin_key_2026";
      if (userData.adminKey !== adminKey) {
        throw new AppError("Unauthorized role selection", 403);
      }
      assignedRole = "super_admin";
    }

    const newUser = await AuthRepository.createUser({
      name,
      email,
      password,
      role: assignedRole
    });

    // Strip password from returned user object
    const user = newUser.toObject();
    delete user.password;

    return user;
  }

  async login(email, password) {
    const user = await AuthRepository.findUserByEmail(email);
    
    // Check if user exists and password is correct
    if (!user || !(await user.comparePassword(password))) {
      throw new AppError("Invalid email or password", 401);
    }

    if (user.status !== "active") {
      throw new AppError(`Your account is currently ${user.status}. Please contact support.`, 403);
    }

    // Generate tokens
    const accessToken = tokenHelpers.generateAccessToken(user);
    const refreshToken = tokenHelpers.generateRefreshToken(user);

    // Save refresh token to DB with expiry (e.g. 7 days)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);
    await AuthRepository.saveRefreshToken(user._id, refreshToken, expiresAt);

    // Clean user object
    const userObj = user.toObject();
    delete userObj.password;

    return {
      user: userObj,
      accessToken,
      refreshToken
    };
  }

  async logout(refreshTokenString) {
    if (!refreshTokenString) {
      throw new AppError("Refresh token is required", 400);
    }
    // Delete refresh token from DB
    await AuthRepository.deleteRefreshToken(refreshTokenString);
  }

  async refreshToken(refreshTokenString) {
    if (!refreshTokenString) {
      throw new AppError("Refresh token is required", 400);
    }

    // Verify token validity
    let decoded;
    try {
      decoded = tokenHelpers.verifyRefreshToken(refreshTokenString);
    } catch (err) {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    // Find refresh token in DB
    const savedToken = await AuthRepository.findRefreshToken(refreshTokenString);
    if (!savedToken) {
      throw new AppError("Session not found or expired", 401);
    }

    const user = savedToken.user;
    if (!user || user.status !== "active") {
      throw new AppError("User account is inactive or deleted", 401);
    }

    // Generate new access token
    const newAccessToken = tokenHelpers.generateAccessToken(user);

    return {
      accessToken: newAccessToken
    };
  }

  async forgotPassword(email) {
    const user = await AuthRepository.findUserByEmail(email);
    if (!user) {
      // In production, we say check your email to avoid user enumeration,
      // but for administration clarity we can throw 404 or return success.
      // Let's throw a clean error for user clarity.
      throw new AppError("No account found with that email address", 404);
    }

    // Generate random reset token
    const resetToken = crypto.randomBytes(32).toString("hex");
    
    // Hash token and set expiry (1 hour)
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    const expiresAt = new Date(Date.now() + 3600 * 1000);

    await AuthRepository.saveUserResetToken(user._id, hashedToken, expiresAt);

    // Send email
    const resetUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/reset-password?token=${resetToken}`;
    const emailMessage = `
      <p>You requested a password reset for your AURA Fashion account.</p>
      <p>Please click the link below to change your password (expires in 1 hour):</p>
      <a href="${resetUrl}" target="_blank">${resetUrl}</a>
      <p>If you did not request this, please ignore this email.</p>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: "AURA - Password Reset Request",
        message: emailMessage
      });
    } catch (error) {
      // Rollback database token save on email failure
      await AuthRepository.clearUserResetFields(user._id);
      throw new AppError("Email could not be sent. Please try again later.", 500);
    }
  }

  async resetPassword(tokenString, newPassword) {
    const hashedToken = crypto.createHash("sha256").update(tokenString).digest("hex");
    
    const user = await AuthRepository.findUserByResetToken(hashedToken);
    if (!user) {
      throw new AppError("Token is invalid or has expired", 400);
    }

    // Update password
    // Pre-save hook will automatically hash the password
    user.password = newPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    // Log out of all devices by clearing all user refresh tokens
    await AuthRepository.deleteAllUserRefreshTokens(user._id);
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await AuthRepository.findUserById(userId).select("+password");
    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Verify current password
    if (!(await user.comparePassword(currentPassword))) {
      throw new AppError("Incorrect current password", 401);
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Clear active sessions
    await AuthRepository.deleteAllUserRefreshTokens(userId);
  }
}

export default new AuthService();
