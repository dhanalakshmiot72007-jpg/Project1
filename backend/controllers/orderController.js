import crypto from 'crypto';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { isValidObjectId } from '../middleware/validateObjectId.js';

const ALLOWED_PAYMENT_METHODS = [
  'Demo Card',
  'Demo UPI',
  'Demo Bank Transfer',
  'Cash on Delivery (Demo)'
];

const ALLOWED_ORDER_STATUSES = [
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled'
];

const ALLOWED_PAYMENT_STATUSES = ['Demo Paid', 'Pending'];

const generateOrderId = () => {
  const now = new Date();
  const datePart = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0')
  ].join('');
  const randomPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `JEA-${datePart}-${randomPart}`;
};

/**
 * @desc    Place a new customer order (demo payment)
 * @route   POST /api/orders
 * @access  Public / Optional Customer (links customer account when authenticated)
 */
export const placeOrder = async (req, res, next) => {
  try {
    const {
      customerDetails,
      deliveryAddress,
      items,
      paymentMethod,
      notes
    } = req.body;

    // 1. Validate customer details
    if (!customerDetails || typeof customerDetails !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Customer details are required.'
      });
    }

    const name = typeof customerDetails.name === 'string' ? customerDetails.name.trim() : '';
    const email = typeof customerDetails.email === 'string' ? customerDetails.email.trim().toLowerCase() : '';
    const phone = typeof customerDetails.phone === 'string' ? customerDetails.phone.trim() : '';

    if (name.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid full name (at least 2 characters).'
      });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.'
      });
    }

    if (phone.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid contact phone number.'
      });
    }

    // 2. Validate delivery address
    if (!deliveryAddress || typeof deliveryAddress !== 'object') {
      return res.status(400).json({
        success: false,
        message: 'Delivery address is required.'
      });
    }

    const street = typeof deliveryAddress.street === 'string' ? deliveryAddress.street.trim() : '';
    const city = typeof deliveryAddress.city === 'string' ? deliveryAddress.city.trim() : '';
    const state = typeof deliveryAddress.state === 'string' ? deliveryAddress.state.trim() : '';
    const postalCode = typeof deliveryAddress.postalCode === 'string' ? deliveryAddress.postalCode.trim() : '';
    const country =
      typeof deliveryAddress.country === 'string' && deliveryAddress.country.trim()
        ? deliveryAddress.country.trim()
        : 'India';

    if (!street || !city || !state || !postalCode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide street, city, state, and postal code for delivery.'
      });
    }

    // 3. Validate order items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Your order must include at least one jewellery piece.'
      });
    }

    const normalizedItems = [];
    for (const rawItem of items) {
      if (!rawItem || typeof rawItem !== 'object') {
        return res.status(400).json({
          success: false,
          message: 'Invalid item format in order.'
        });
      }

      const rawId = String(rawItem.productId || rawItem.id || '').trim();
      const qty = Number(rawItem.quantity);

      if (!rawId) {
        return res.status(400).json({
          success: false,
          message: 'Each order item must include a product identifier.'
        });
      }

      if (!Number.isInteger(qty) || qty < 1) {
        return res.status(400).json({
          success: false,
          message: 'Each item must have a whole-number quantity of at least 1.'
        });
      }

      // Check MongoDB Product catalog first if product exists there
      const productQuery = isValidObjectId(rawId)
        ? { $or: [{ productId: rawId }, { _id: rawId }] }
        : { productId: rawId };
      const dbProduct = await Product.findOne(productQuery).lean();

      const itemName = dbProduct?.name || (typeof rawItem.name === 'string' ? rawItem.name.trim() : '');
      const itemPrice = dbProduct ? Number(dbProduct.price) : Number(rawItem.price);

      if (!itemName) {
        return res.status(400).json({
          success: false,
          message: `Product name is required for item '${rawId}'.`
        });
      }

      if (!Number.isFinite(itemPrice) || itemPrice < 0) {
        return res.status(400).json({
          success: false,
          message: `Invalid price for item '${itemName}'.`
        });
      }

      normalizedItems.push({
        productId: dbProduct?.productId || rawId,
        name: itemName,
        subCategory: dbProduct?.subCategory || (typeof rawItem.subCategory === 'string' ? rawItem.subCategory.trim() : ''),
        price: itemPrice,
        quantity: qty,
        image: dbProduct?.image || (typeof rawItem.image === 'string' ? rawItem.image.trim() : '')
      });
    }

    // 4. Compute authoritative total amount on server
    const totalAmount = normalizedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const chosenPaymentMethod =
      typeof paymentMethod === 'string' && ALLOWED_PAYMENT_METHODS.includes(paymentMethod)
        ? paymentMethod
        : 'Demo Card';

    const paymentStatus = chosenPaymentMethod === 'Cash on Delivery (Demo)' ? 'Pending' : 'Demo Paid';

    // Generate unique Order ID (retry on rare collision)
    let orderId = generateOrderId();
    while (await Order.exists({ orderId })) {
      orderId = generateOrderId();
    }

    const order = new Order({
      orderId,
      customer: req.customer?._id || null,
      customerDetails: { name, email, phone },
      deliveryAddress: { street, city, state, postalCode, country },
      items: normalizedItems,
      totalAmount,
      paymentMethod: chosenPaymentMethod,
      paymentStatus,
      orderStatus: 'Confirmed',
      notes: typeof notes === 'string' ? notes.trim().slice(0, 500) : ''
    });

    const savedOrder = await order.save();

    res.status(201).json({
      success: true,
      message: 'Your demo order has been placed successfully.',
      order: savedOrder
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get order history for the currently authenticated customer
 * @route   GET /api/orders/my-orders
 * @access  Protected (Customer only)
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ customer: req.customer._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all customer orders for Admin Orders view
 * @route   GET /api/orders
 * @access  Protected (Admin only)
 */
export const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && ALLOWED_ORDER_STATUSES.includes(status)) {
      filter.orderStatus = status;
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update order status or payment status (Admin)
 * @route   PATCH /api/orders/:id/status
 * @access  Protected (Admin only)
 */
export const updateOrderStatusAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { orderStatus, paymentStatus } = req.body;

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    if (orderStatus !== undefined) {
      if (!ALLOWED_ORDER_STATUSES.includes(orderStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid order status. Allowed values: ${ALLOWED_ORDER_STATUSES.join(', ')}.`
        });
      }
      order.orderStatus = orderStatus;
    }

    if (paymentStatus !== undefined) {
      if (!ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
        return res.status(400).json({
          success: false,
          message: `Invalid payment status. Allowed values: ${ALLOWED_PAYMENT_STATUSES.join(', ')}.`
        });
      }
      order.paymentStatus = paymentStatus;
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: `Order ${order.orderId} updated.`,
      order
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an order (Admin)
 * @route   DELETE /api/orders/:id
 * @access  Protected (Admin only)
 */
export const deleteOrderAdmin = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Order.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Order not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: `Order ${deleted.orderId} deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};
