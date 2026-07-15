import AuthService from "../services/AuthService.js";
import { sendResponse, catchAsync } from "../../../utils/response.js";

export class AuthController {
  register = catchAsync(async (req, res) => {
    const user = await AuthService.register(req.body);
    return sendResponse(res, 211, "User registered successfully", user);
  });

  login = catchAsync(async (req, res) => {
    const { email, password } = req.body;
    const data = await AuthService.login(email, password);

    // Save refresh token in HTTP-only secure cookie for additional safety
    res.cookie("refreshToken", data.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // HTTPS only in prod
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
    });

    return sendResponse(res, 200, "Login successful", {
      user: data.user,
      accessToken: data.accessToken
    });
  });

  logout = catchAsync(async (req, res) => {
    // Read token from cookie first, fall back to body
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    
    await AuthService.logout(token);
    
    // Clear cookie
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict"
    });

    return sendResponse(res, 200, "Logged out successfully");
  });

  refreshToken = catchAsync(async (req, res) => {
    const token = req.cookies?.refreshToken || req.body.refreshToken;
    const data = await AuthService.refreshToken(token);
    return sendResponse(res, 200, "Access token refreshed successfully", data);
  });

  forgotPassword = catchAsync(async (req, res) => {
    await AuthService.forgotPassword(req.body.email);
    return sendResponse(res, 200, "Password reset link sent to your email");
  });

  resetPassword = catchAsync(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    await AuthService.resetPassword(token, password);
    return sendResponse(res, 200, "Password has been reset successfully");
  });

  changePassword = catchAsync(async (req, res) => {
    const userId = req.user.id; // Set by Auth middleware
    const { currentPassword, newPassword } = req.body;

    await AuthService.changePassword(userId, currentPassword, newPassword);
    return sendResponse(res, 200, "Password changed successfully");
  });
}

export default new AuthController();
