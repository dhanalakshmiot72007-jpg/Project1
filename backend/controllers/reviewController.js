import Review from '../models/Review.js';

/**
 * @desc    Get all approved reviews for public jewellery website
 * @route   GET /api/reviews
 * @access  Public
 */
export const getPublicReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ isApproved: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reviews (pending & approved) for Admin Review Management
 * @route   GET /api/reviews/admin
 * @access  Protected (Admin only)
 */
export const getAllReviewsAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status === 'pending') {
      filter.isApproved = false;
    } else if (status === 'approved') {
      filter.isApproved = true;
    }

    const reviews = await Review.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: reviews.length,
      reviews
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit a customer review
 * @route   POST /api/reviews
 * @access  Public (Reviews require admin approval before appearing publicly)
 */
export const createReview = async (req, res, next) => {
  try {
    const { name, email, location, pieceAcquired, metal, rating, feedback } = req.body;

    if (!name || !feedback) {
      return res.status(400).json({
        success: false,
        message: 'Name and feedback are required.'
      });
    }

    const newReview = new Review({
      name: name.trim(),
      email: email ? email.trim() : '',
      location: location ? location.trim() : 'Place Vendôme, Paris',
      pieceAcquired: pieceAcquired ? pieceAcquired.trim() : 'High Jewellery Creation',
      metal: metal ? metal.trim() : '',
      rating: rating ? Number(rating) : 5,
      feedback: feedback.trim(),
      isApproved: false, // Requires admin approval
      date: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    });

    const saved = await newReview.save();

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully. It will be displayed upon atelier verification.',
      review: saved
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve or toggle review approval status
 * @route   PATCH /api/reviews/:id/approve
 * @access  Protected (Admin only)
 */
export const approveReview = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isApproved } = req.body;

    const review = await Review.findById(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.'
      });
    }

    review.isApproved = isApproved !== undefined ? isApproved : true;
    await review.save();

    res.status(200).json({
      success: true,
      message: `Review by ${review.name} has been ${review.isApproved ? 'approved' : 'moved to pending'}.`,
      review
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a review
 * @route   DELETE /api/reviews/:id
 * @access  Protected (Admin only)
 */
export const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await Review.findByIdAndDelete(id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

