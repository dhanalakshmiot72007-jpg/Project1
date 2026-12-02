import Product from '../models/Product.js';
import { isValidObjectId } from '../middleware/validateObjectId.js';
import { removeMulterFile, removeUploadByUrl } from '../middleware/uploadMiddleware.js';

/**
 * Builds a query filter matching a product by productId or valid MongoDB ObjectId.
 */
const buildProductIdFilter = (id) => ({
  $or: [
    { productId: id },
    ...(isValidObjectId(id) ? [{ _id: id }] : [])
  ]
});

/**
 * Parses and validates product specs (JSON string, plain object, or Map) into a clean string map.
 */
const parseProductSpecs = (rawSpecs) => {
  if (rawSpecs === undefined) return undefined;
  if (rawSpecs === null) return {};

  let parsed = rawSpecs;
  if (typeof rawSpecs === 'string') {
    const trimmed = rawSpecs.trim();
    if (!trimmed) return {};
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      const error = new Error('Invalid specs JSON format. Expected a JSON object.');
      error.statusCode = 400;
      throw error;
    }
  }

  if (parsed instanceof Map) {
    parsed = Object.fromEntries(parsed);
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    const error = new Error('Product specs must be a key-value object.');
    error.statusCode = 400;
    throw error;
  }

  const cleanSpecs = {};
  for (const [key, value] of Object.entries(parsed)) {
    const cleanKey = String(key).trim();
    if (!cleanKey) continue;
    if (cleanKey.includes('.') || cleanKey.startsWith('$')) {
      const error = new Error(`Invalid spec key '${cleanKey}'. Spec keys cannot contain '.' or start with '$'.`);
      error.statusCode = 400;
      throw error;
    }
    if (value === undefined || value === null) continue;
    cleanSpecs[cleanKey] = String(value).trim();
  }

  return cleanSpecs;
};

/**
 * Parses a numeric field and throws a 400 error if non-numeric.
 */
const parseNumericField = (value, fieldName) => {
  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num)) {
    const error = new Error(`${fieldName} must be a valid number.`);
    error.statusCode = 400;
    throw error;
  }
  return num;
};

/**
 * Deletes local /uploads/... files that are no longer referenced by any product.
 */
const cleanupUnusedProductImages = async (imagePaths, excludeProductId = null) => {
  const uniqueLocalPaths = [
    ...new Set(
      imagePaths.filter((img) => typeof img === 'string' && img.startsWith('/uploads/'))
    )
  ];

  for (const imgPath of uniqueLocalPaths) {
    const stillReferenced = await Product.exists({
      ...(excludeProductId ? { _id: { $ne: excludeProductId } } : {}),
      $or: [{ image: imgPath }, { fallbackImage: imgPath }]
    });

    if (!stillReferenced) {
      await removeUploadByUrl(imgPath);
    }
  }
};

/**
 * @desc    Get all products (with optional category, search, and availability filters)
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = async (req, res, next) => {
  try {
    const { category, subCategory, search, isAvailable } = req.query;
    const filter = {};

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (subCategory && subCategory !== 'all') {
      filter.subCategory = subCategory;
    }

    if (isAvailable !== undefined) {
      filter.isAvailable = isAvailable === 'true';
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { gemstone: { $regex: search, $options: 'i' } },
        { metal: { $regex: search, $options: 'i' } },
        { productId: { $regex: search, $options: 'i' } }
      ];
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      products
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single product by ID or productId
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne(buildProductIdFilter(id));

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product with ID '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      product
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new product
 * @route   POST /api/products
 * @access  Protected (Admin only)
 */
export const createProduct = async (req, res, next) => {
  try {
    const {
      productId,
      name,
      category,
      subCategory,
      price,
      rating,
      reviewsCount,
      tag,
      metal,
      gemstone,
      caratWeight,
      description,
      specs,
      isAvailable,
      image: imageUrl
    } = req.body;

    // Determine final image path
    let finalImage = typeof imageUrl === 'string' ? imageUrl.trim() : imageUrl;
    if (req.file) {
      // Build server relative URL
      finalImage = `/uploads/${req.file.filename}`;
    }

    if (!finalImage) {
      await removeMulterFile(req.file);
      return res.status(400).json({
        success: false,
        message: 'Product image (file upload or image URL) is required.'
      });
    }

    if (!name || typeof name !== 'string' || !name.trim() || !category || typeof category !== 'string' || !category.trim() || price === undefined || price === '') {
      await removeMulterFile(req.file);
      return res.status(400).json({
        success: false,
        message: 'Product name, category, and price are required fields.'
      });
    }

    const parsedPrice = parseNumericField(price, 'Price');
    const parsedRating = rating !== undefined && rating !== '' ? parseNumericField(rating, 'Rating') : 5.0;
    const parsedReviewsCount = reviewsCount !== undefined && reviewsCount !== '' ? parseNumericField(reviewsCount, 'Reviews count') : 0;
    const parsedSpecs = parseProductSpecs(specs);

    // Auto-generate unique productId if omitted
    const generatedProductId = productId && String(productId).trim()
      ? String(productId).trim()
      : `JEA-${Date.now().toString().slice(-6)}-${Math.floor(Math.random() * 900 + 100)}`;

    const newProduct = new Product({
      productId: generatedProductId,
      name: name.trim(),
      category: category.trim(),
      subCategory: subCategory ? String(subCategory).trim() : '',
      price: parsedPrice,
      rating: parsedRating,
      reviewsCount: parsedReviewsCount,
      tag: tag ? String(tag).trim() : '',
      metal: metal ? String(metal).trim() : '',
      gemstone: gemstone ? String(gemstone).trim() : '',
      caratWeight: caratWeight ? String(caratWeight).trim() : '',
      description: description ? String(description).trim() : '',
      ...(parsedSpecs !== undefined && { specs: parsedSpecs }),
      image: finalImage,
      fallbackImage: finalImage,
      isAvailable: isAvailable !== undefined ? (isAvailable === 'true' || isAvailable === true) : true
    });

    const saved = await newProduct.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully.',
      product: saved
    });
  } catch (error) {
    await removeMulterFile(req.file);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A product with this productId already exists. Please use a unique identifier.'
      });
    }
    next(error);
  }
};

/**
 * @desc    Update existing product
 * @route   PUT /api/products/:id
 * @access  Protected (Admin only)
 */
export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findOne(buildProductIdFilter(id));

    if (!product) {
      await removeMulterFile(req.file);
      return res.status(404).json({
        success: false,
        message: `Product '${id}' not found.`
      });
    }

    const previousImages = [product.image, product.fallbackImage].filter(Boolean);

    const {
      name,
      category,
      subCategory,
      price,
      rating,
      reviewsCount,
      tag,
      metal,
      gemstone,
      caratWeight,
      description,
      specs,
      isAvailable,
      image: imageUrl
    } = req.body;

    if (name !== undefined) product.name = String(name).trim();
    if (category !== undefined) product.category = String(category).trim();
    if (subCategory !== undefined) product.subCategory = String(subCategory).trim();
    if (price !== undefined && price !== '') product.price = parseNumericField(price, 'Price');
    if (rating !== undefined && rating !== '') product.rating = parseNumericField(rating, 'Rating');
    if (reviewsCount !== undefined && reviewsCount !== '') product.reviewsCount = parseNumericField(reviewsCount, 'Reviews count');
    if (tag !== undefined) product.tag = String(tag).trim();
    if (metal !== undefined) product.metal = String(metal).trim();
    if (gemstone !== undefined) product.gemstone = String(gemstone).trim();
    if (caratWeight !== undefined) product.caratWeight = String(caratWeight).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (isAvailable !== undefined) {
      product.isAvailable = isAvailable === 'true' || isAvailable === true;
    }

    if (specs !== undefined) {
      product.specs = parseProductSpecs(specs);
      product.markModified('specs');
    }

    // Handle image update from uploaded file or URL
    if (req.file) {
      product.image = `/uploads/${req.file.filename}`;
      product.fallbackImage = product.image;
    } else if (typeof imageUrl === 'string' && imageUrl.trim()) {
      product.image = imageUrl.trim();
      product.fallbackImage = imageUrl.trim();
    }

    const updated = await product.save();

    // Remove replaced local /uploads/ files no longer in use
    const removedImages = previousImages.filter(
      (img) => img !== updated.image && img !== updated.fallbackImage
    );
    await cleanupUnusedProductImages(removedImages, updated._id);

    res.status(200).json({
      success: true,
      message: 'Product updated successfully.',
      product: updated
    });
  } catch (error) {
    await removeMulterFile(req.file);
    next(error);
  }
};

/**
 * @desc    Delete product
 * @route   DELETE /api/products/:id
 * @access  Protected (Admin only)
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findOneAndDelete(buildProductIdFilter(id));

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product '${id}' not found.`
      });
    }

    await cleanupUnusedProductImages([product.image, product.fallbackImage], product._id);

    res.status(200).json({
      success: true,
      message: `Product '${product.name}' (${product.productId}) deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

