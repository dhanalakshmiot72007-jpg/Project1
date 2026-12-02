import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { isValidObjectId } from '../middleware/validateObjectId.js';

/**
 * Builds a query filter matching a category by slug or valid MongoDB ObjectId.
 */
const buildCategoryIdFilter = (id) => ({
  $or: [
    { slug: id.toLowerCase().trim() },
    ...(isValidObjectId(id) ? [{ _id: id }] : [])
  ]
});

/**
 * Attaches active product count to a lean category document.
 */
const attachProductCount = async (category) => {
  const productCount = await Product.countDocuments({ category: category.slug });
  return {
    ...category,
    productCount
  };
};

/**
 * @desc    Get all categories with active status and product count
 * @route   GET /api/categories
 * @access  Public
 */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ order: 1, createdAt: 1 }).lean();

    const categoriesWithCount = await Promise.all(
      categories.map((cat) => attachProductCount(cat))
    );

    res.status(200).json({
      success: true,
      count: categoriesWithCount.length,
      categories: categoriesWithCount
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single category by MongoDB ID or slug
 * @route   GET /api/categories/:id
 * @access  Public
 */
export const getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const category = await Category.findOne(buildCategoryIdFilter(id)).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      category: await attachProductCount(category)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single category by slug
 * @route   GET /api/categories/slug/:slug
 * @access  Public
 */
export const getCategoryBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;
    const cleanSlug = slug.toLowerCase().trim();
    const category = await Category.findOne({ slug: cleanSlug }).lean();

    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category '${slug}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      category: await attachProductCount(category)
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new jewellery category
 * @route   POST /api/categories
 * @access  Protected (Admin only)
 */
export const createCategory = async (req, res, next) => {
  try {
    const {
      slug,
      name,
      eyebrow,
      heading,
      subtitle,
      badge,
      subCategories,
      image,
      order,
      isActive
    } = req.body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required.'
      });
    }

    let parsedOrder = 0;
    if (order !== undefined && order !== '') {
      parsedOrder = Number(order);
      if (Number.isNaN(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: 'Category order must be a valid number.'
        });
      }
    }

    // Auto-generate clean slug if not explicitly passed
    const generatedSlug = slug && slug.trim()
      ? slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
      : name.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');

    // Parse subCategories if passed as comma separated string or array
    let parsedSubs = [];
    if (Array.isArray(subCategories)) {
      parsedSubs = subCategories.map((s) => String(s).trim()).filter(Boolean);
    } else if (typeof subCategories === 'string') {
      parsedSubs = subCategories.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const newCategory = new Category({
      slug: generatedSlug,
      name: name.trim(),
      eyebrow: eyebrow ? eyebrow.trim() : '',
      heading: heading ? heading.trim() : '',
      subtitle: subtitle ? subtitle.trim() : '',
      badge: badge ? badge.trim() : '',
      subCategories: parsedSubs,
      image: image ? image.trim() : '',
      order: parsedOrder,
      isActive: isActive !== undefined ? isActive : true
    });

    const saved = await newCategory.save();

    res.status(201).json({
      success: true,
      message: 'Category created successfully.',
      category: saved
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A category with this identifier slug already exists.'
      });
    }
    next(error);
  }
};

/**
 * @desc    Update category
 * @route   PUT /api/categories/:id
 * @access  Protected (Admin only)
 */
export const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne(buildCategoryIdFilter(id));

    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category '${id}' not found.`
      });
    }

    const {
      name,
      eyebrow,
      heading,
      subtitle,
      badge,
      subCategories,
      image,
      order,
      isActive
    } = req.body;

    if (name !== undefined) category.name = String(name).trim();
    if (eyebrow !== undefined) category.eyebrow = String(eyebrow).trim();
    if (heading !== undefined) category.heading = String(heading).trim();
    if (subtitle !== undefined) category.subtitle = String(subtitle).trim();
    if (badge !== undefined) category.badge = String(badge).trim();
    if (image !== undefined) category.image = String(image).trim();
    if (order !== undefined && order !== '') {
      const parsedOrder = Number(order);
      if (Number.isNaN(parsedOrder)) {
        return res.status(400).json({
          success: false,
          message: 'Category order must be a valid number.'
        });
      }
      category.order = parsedOrder;
    }
    if (isActive !== undefined) category.isActive = isActive;

    if (subCategories !== undefined) {
      if (Array.isArray(subCategories)) {
        category.subCategories = subCategories.map((s) => String(s).trim()).filter(Boolean);
      } else if (typeof subCategories === 'string') {
        category.subCategories = subCategories.split(',').map((s) => s.trim()).filter(Boolean);
      }
    }

    const updated = await category.save();

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
      category: updated
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete category
 * @route   DELETE /api/categories/:id
 * @access  Protected (Admin only)
 */
export const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await Category.findOneAndDelete(buildCategoryIdFilter(id));

    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category '${id}' not found.`
      });
    }

    res.status(200).json({
      success: true,
      message: `Category '${category.name}' deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

