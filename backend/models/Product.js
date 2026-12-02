import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    productId: {
      type: String,
      required: [true, 'Product ID is required'],
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    subCategory: {
      type: String,
      trim: true
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price must be positive']
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5
    },
    reviewsCount: {
      type: Number,
      default: 0
    },
    tag: {
      type: String,
      trim: true
    },
    metal: {
      type: String,
      trim: true
    },
    gemstone: {
      type: String,
      trim: true
    },
    caratWeight: {
      type: String,
      trim: true
    },
    image: {
      type: String,
      required: [true, 'Product image URL is required']
    },
    fallbackImage: {
      type: String
    },
    description: {
      type: String,
      trim: true
    },
    specs: {
      type: Map,
      of: String
    },
    isAvailable: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;

