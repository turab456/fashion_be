import express from "express";
import AuthController from "../controllers/AuthController.js";
import {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
  validateChangePassword
} from "../validators/authValidators.js";
import { protect } from "../../../middlewares/auth.js";
import { authLimiter } from "../../../middlewares/rateLimiter.js";

const router = express.Router();

/**
 * @openapi
 * /api/v1/auth/register:
 *   post:
 *     summary: Register a new customer or administrator
 *     description: Creates a user account. Admin registration requires a valid administrative key.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Jane Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: jane@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: password123
 *               role:
 *                 type: string
 *                 enum: [customer, super_admin]
 *                 default: customer
 *                 example: customer
 *               adminKey:
 *                 type: string
 *                 description: Security key required to register as super_admin
 *                 example: aura_secret_admin_key_2026
 *     responses:
 *       211:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: User registered successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       example: 66928e48fc13ae30e4b8590c
 *                     name:
 *                       type: string
 *                       example: Jane Doe
 *                     email:
 *                       type: string
 *                       example: jane@example.com
 *                     role:
 *                       type: string
 *                       example: customer
 *                     status:
 *                       type: string
 *                       example: active
 *       400:
 *         description: Validation failed or email already registered
 *       403:
 *         description: Unauthorized role selection or invalid admin key
 */
router.post("/register", validateRegister, AuthController.register);

/**
 * @openapi
 * /api/v1/auth/login:
 *   post:
 *     summary: Authenticate user session
 *     description: Verifies user credentials, returns access tokens and user profiles. Saves the refresh token in secure HTTP-only cookies.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@aurafashion.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: admin123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Login successful
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: 66928e48fc13ae30e4b8590c
 *                         name:
 *                           type: string
 *                           example: Super Admin
 *                         email:
 *                           type: string
 *                           example: admin@aurafashion.com
 *                         role:
 *                           type: string
 *                           example: super_admin
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: User account suspended or blocked
 */
router.post("/login", authLimiter, validateLogin, AuthController.login);

/**
 * @openapi
 * /api/v1/auth/logout:
 *   post:
 *     summary: End active user session
 *     description: Clears session refresh tokens and invalidates browser auth cookies.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token string (falls back to HTTP-only cookie if empty)
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       400:
 *         description: Refresh token is required
 */
router.post("/logout", AuthController.logout);

/**
 * @openapi
 * /api/v1/auth/refresh-token:
 *   post:
 *     summary: Renew JWT access token
 *     description: Submits refresh tokens (via body or cookies) to obtain fresh short-lived authorization keys.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: Refresh token string (falls back to HTTP-only cookie if empty)
 *                 example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Access token refreshed successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     accessToken:
 *                       type: string
 *                       example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       401:
 *         description: Session expired, invalid refresh token
 */
router.post("/refresh-token", AuthController.refreshToken);

/**
 * @openapi
 * /api/v1/auth/forgot-password:
 *   post:
 *     summary: Request password reset link
 *     description: Generates a temporary secure token and dispatches reset URL containing the token via email.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: customer@example.com
 *     responses:
 *       200:
 *         description: Password reset link sent to your email
 *       404:
 *         description: Email address not found
 */
router.post("/forgot-password", authLimiter, validateForgotPassword, AuthController.forgotPassword);

/**
 * @openapi
 * /api/v1/auth/reset-password/{token}:
 *   post:
 *     summary: Reset account password
 *     description: Validates secure email token and overwrites user password. Logs out all active user sessions globally.
 *     tags:
 *       - Authentication
 *     parameters:
 *       - name: token
 *         in: path
 *         required: true
 *         description: Secure password reset token received via email
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - password
 *             properties:
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: newPassword123
 *     responses:
 *       200:
 *         description: Password reset successful
 *       400:
 *         description: Token is invalid or expired
 */
router.post("/reset-password/:token", validateResetPassword, AuthController.resetPassword);

/**
 * @openapi
 * /api/v1/auth/change-password:
 *   post:
 *     summary: Change password (Authenticated)
 *     description: Requires valid JWT Authorization headers, validates current credentials, and updates to a new password.
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *                 example: currentPassword123
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 minLength: 6
 *                 example: myNewPassword456
 *     responses:
 *       200:
 *         description: Password changed successfully
 *       401:
 *         description: Authorization expired or incorrect current credentials
 */
router.post("/change-password", protect, validateChangePassword, AuthController.changePassword);

export default router;
