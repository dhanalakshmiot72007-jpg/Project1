import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: [true, 'Category slug is required'],
      unique: true,
      trim: true,
      lowercase: true
    },
    name: {
      type: String,
      required: [true, 'Category name is required'],
      trim: true
    },
    eyebrow: {
      type: String,
      trim: true
    },
    heading: {
      type: String,
      trim: true
    },
    subtitle: {
      type: String,
      trim: true
    },
    badge: {
      type: String,
      trim: true
    },
    subCategories: [
      {
        type: String,
        trim: true
      }
    ],
    image: {
      type: String,
      trim: true
    },
    order: {
      type: Number,
      default: 0
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Category = mongoose.model('Category', categorySchema);

export default Category;

