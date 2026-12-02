import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    location: {
      type: String,
      trim: true,
      default: 'Paris, France'
    },
    pieceAcquired: {
      type: String,
      trim: true
    },
    metal: {
      type: String,
      trim: true
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: [1, 'Minimum rating is 1'],
      max: [5, 'Maximum rating is 5'],
      default: 5
    },
    feedback: {
      type: String,
      required: [true, 'Review feedback text is required'],
      trim: true
    },
    isApproved: {
      type: Boolean,
      default: false
    },
    demoLabel: {
      type: String,
      trim: true
    },
    date: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true
  }
);

const Review = mongoose.model('Review', reviewSchema);

export default Review;

