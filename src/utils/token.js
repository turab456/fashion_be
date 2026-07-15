import jwt from "jsonwebtoken";

const getAccessTokenSecret = () => process.env.JWT_SECRET || "fallback_access_secret_98432104928340";
const getRefreshTokenSecret = () => process.env.JWT_REFRESH_SECRET || "fallback_refresh_secret_76541298402943";

/**
 * Signs a short-lived JSON Web Token for requests.
 * @param {Object} user - User document
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    getAccessTokenSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "15m" }
  );
};

/**
 * Signs a long-lived sliding JSON Web Token for session updates.
 * @param {Object} user - User document
 */
export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    getRefreshTokenSecret(),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d" }
  );
};

/**
 * Decodes and verifies a given access token.
 * @param {String} token - JWT Access token
 */
export const verifyAccessToken = (token) => {
  return jwt.verify(token, getAccessTokenSecret());
};

/**
 * Decodes and verifies a given refresh token.
 * @param {String} token - JWT Refresh token
 */
export const verifyRefreshToken = (token) => {
  return jwt.verify(token, getRefreshTokenSecret());
};

export default {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken
};
