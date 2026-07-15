import AppError from "../utils/AppError.js";
import tokenHelpers from "../utils/token.js";
import User from "../modules/auth/models/User.js";

/**
 * Middleware: Guards routes ensuring requests contain valid JWT access tokens.
 */
export const protect = async (req, res, next) => {
  let token;

  // Read token from Authorization Header
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(new AppError("You are not logged in. Please log in to gain access.", 401));
  }

  try {
    // Verify token
    const decoded = tokenHelpers.verifyAccessToken(token);

    // Check if user still exists and status is active
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new AppError("The user belonging to this token no longer exists.", 401));
    }

    if (user.status !== "active") {
      return next(new AppError(`User account is currently ${user.status}. Access denied.`, 403));
    }

    // Grant access and save user parameters to request object
    req.user = user;
    next();
  } catch (error) {
    return next(new AppError("Invalid or expired access token. Please log in again.", 401));
  }
};

/**
 * Middleware: Restricts access to specified roles.
 * @param {...String} roles - List of allowed roles (e.g., 'super_admin')
 */
export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action.", 403));
    }
    next();
  };
};

export default {
  protect,
  restrictTo
};
