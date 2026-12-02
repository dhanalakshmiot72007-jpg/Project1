import Newsletter from '../models/Newsletter.js';
import { isValidObjectId } from '../middleware/validateObjectId.js';

/**
 * @desc    Subscribe to JEA Newsletter / Privilege Circle
 * @route   POST /api/newsletter
 * @access  Public
 */
export const subscribeNewsletter = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    let subscriber = await Newsletter.findOne({ email: cleanEmail });

    if (subscriber) {
      if (subscriber.isSubscribed) {
        return res.status(200).json({
          success: true,
          message: 'You are already a member of the JEA Privilege Circle.',
          subscriber
        });
      }
      subscriber.isSubscribed = true;
      subscriber.subscribedAt = new Date();
      await subscriber.save();
      return res.status(200).json({
        success: true,
        message: 'Welcome back to the JEA Privilege Circle.',
        subscriber
      });
    }

    subscriber = new Newsletter({
      email: cleanEmail,
      isSubscribed: true
    });

    await subscriber.save();

    res.status(201).json({
      success: true,
      message: 'Thank you for joining the JEA Privilege Circle.',
      subscriber
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all newsletter subscribers for Admin Management
 * @route   GET /api/newsletter
 * @access  Protected (Admin only)
 */
export const getSubscribersAdmin = async (req, res, next) => {
  try {
    const subscribers = await Newsletter.find().sort({ subscribedAt: -1 });

    res.status(200).json({
      success: true,
      count: subscribers.length,
      subscribers
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete or unsubscribe newsletter member
 * @route   DELETE /api/newsletter/:id
 * @access  Protected (Admin only)
 */
export const deleteSubscriber = async (req, res, next) => {
  try {
    const { id } = req.params;

    const subscriber = await Newsletter.findOneAndDelete({
      $or: [
        { email: id.toLowerCase().trim() },
        ...(isValidObjectId(id) ? [{ _id: id }] : [])
      ]
    });

    if (!subscriber) {
      return res.status(404).json({
        success: false,
        message: 'Subscriber not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: `Subscriber '${subscriber.email}' removed successfully.`
    });
  } catch (error) {
    next(error);
  }
};

