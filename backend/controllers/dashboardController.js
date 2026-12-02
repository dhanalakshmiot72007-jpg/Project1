import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import Order from '../models/Order.js';

/**
 * @desc    Get aggregated dashboard metrics and summary statistics
 * @route   GET /api/admin/stats
 * @access  Protected (Admin only)
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalCategories,
      totalReviews,
      pendingReviews,
      approvedReviews,
      totalContacts,
      unreadContacts,
      newsletterSubscribers,
      totalOrders,
      confirmedOrders,
      recentProducts,
      recentContacts,
      recentReviews,
      recentSubscribers,
      recentOrders
    ] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Review.countDocuments(),
      Review.countDocuments({ isApproved: false }),
      Review.countDocuments({ isApproved: true }),
      Contact.countDocuments(),
      Contact.countDocuments({ isRead: false }),
      Newsletter.countDocuments({ isSubscribed: true }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Confirmed' }),
      Product.find().sort({ createdAt: -1 }).limit(5).lean(),
      Contact.find().sort({ createdAt: -1 }).limit(5).lean(),
      Review.find().sort({ createdAt: -1 }).limit(5).lean(),
      Newsletter.find().sort({ subscribedAt: -1 }).limit(5).lean(),
      Order.find().sort({ createdAt: -1 }).limit(5).lean()
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        totalCategories,
        totalReviews,
        pendingReviews,
        approvedReviews,
        totalContacts,
        unreadContacts,
        newsletterSubscribers,
        totalOrders,
        confirmedOrders
      },
      recent: {
        products: recentProducts,
        contacts: recentContacts,
        reviews: recentReviews,
        subscribers: recentSubscribers,
        orders: recentOrders
      }
    });
  } catch (error) {
    next(error);
  }
};

