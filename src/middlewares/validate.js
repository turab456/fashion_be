import { validationResult } from "express-validator";

/**
 * Middleware: Intercepts Express requests to verify validation schema outcomes.
 * Dispatches a formatted bad request payload if validations fail.
 */
export const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorDetails = errors.array().map((err) => ({
      field: err.path,
      message: err.msg
    }));

    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errorDetails
    });
  }
  next();
};

export default handleValidation;
