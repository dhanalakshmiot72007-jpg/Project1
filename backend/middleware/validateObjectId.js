import mongoose from 'mongoose';

/**
 * Strictly validates whether a string is a 24-character hex MongoDB ObjectId.
 */
export const isValidObjectId = (id) => {
  return (
    typeof id === 'string' &&
    /^[0-9a-fA-F]{24}$/.test(id) &&
    mongoose.Types.ObjectId.isValid(id)
  );
};

/**
 * Express middleware to validate a route param as a MongoDB ObjectId.
 */
export const validateObjectId = (paramName = 'id', resourceName = 'resource') => {
  return (req, res, next) => {
    const value = req.params?.[paramName];
    if (!isValidObjectId(value)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${resourceName} ID format.`
      });
    }
    next();
  };
};

