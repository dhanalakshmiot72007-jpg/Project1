import multer from 'multer';

/**
 * Middleware for handling 404 (Not Found) errors
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Resource Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Maps Multer upload error codes to clear client-friendly messages
 */
const formatMulterError = (err) => {
  switch (err.code) {
    case 'LIMIT_FILE_SIZE':
      return 'Uploaded file is too large. Maximum allowed size is 10MB.';
    case 'LIMIT_UNEXPECTED_FILE':
      return 'Unexpected upload field. Please check the file field name.';
    case 'LIMIT_FILE_COUNT':
      return 'Too many files uploaded.';
    case 'LIMIT_PART_COUNT':
      return 'Too many form parts in upload request.';
    default:
      return err.message || 'File upload failed.';
  }
};

/**
 * Centralized Global Error Handler Middleware
 */
export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || (res.statusCode !== 200 ? res.statusCode : 500);
  let message = err.message || 'Internal Server Error';
  let errors;

  // Multer file upload errors
  if (err instanceof multer.MulterError || err.name === 'MulterError') {
    statusCode = 400;
    message = formatMulterError(err);
  } else if (err.name === 'CastError') {
    // Invalid MongoDB ObjectId or type cast failure
    statusCode = 400;
    message =
      err.kind === 'ObjectId'
        ? `Invalid ${err.path || 'resource'} ID format.`
        : `Invalid value for '${err.path}'.`;
  } else if (err.name === 'ValidationError') {
    // Mongoose schema validation failure
    statusCode = 400;
    errors = Object.values(err.errors || {}).map((e) => e.message);
    message = errors.length > 0 ? errors.join(', ') : 'Validation failed.';
  } else if (err.code === 11000) {
    // MongoDB duplicate key error
    statusCode = 400;
    const duplicateFields = err.keyValue ? Object.keys(err.keyValue).join(', ') : 'resource';
    message = `Duplicate value for ${duplicateFields}.`;
  } else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    // Malformed JSON request body
    statusCode = 400;
    message = 'Invalid JSON request payload.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

