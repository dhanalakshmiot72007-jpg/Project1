import Contact from '../models/Contact.js';

/**
 * @desc    Submit a customer contact message or inquiry
 * @route   POST /api/contact
 * @access  Public
 */
export const submitContact = async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and inquiry message are required fields.'
      });
    }

    const newContact = new Contact({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      subject: subject ? subject.trim() : 'Acquisition Inquiry',
      message: message.trim()
    });

    const saved = await newContact.save();

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been received. Our Place Vendôme concierge will contact you within 24 hours.',
      contact: saved
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all contact inquiries for Admin Contact Management
 * @route   GET /api/contact
 * @access  Protected (Admin only)
 */
export const getContactsAdmin = async (req, res, next) => {
  try {
    const { isRead } = req.query;
    const filter = {};

    if (isRead !== undefined) {
      filter.isRead = isRead === 'true';
    }

    const contacts = await Contact.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: contacts.length,
      contacts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark contact inquiry as read or unread
 * @route   PATCH /api/contact/:id/read
 * @access  Protected (Admin only)
 */
export const markContactRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isRead } = req.body;

    const contact = await Contact.findById(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.'
      });
    }

    contact.isRead = isRead !== undefined ? isRead : true;
    await contact.save();

    res.status(200).json({
      success: true,
      message: `Message marked as ${contact.isRead ? 'read' : 'unread'}.`,
      contact
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete contact inquiry
 * @route   DELETE /api/contact/:id
 * @access  Protected (Admin only)
 */
export const deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findByIdAndDelete(id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Contact message deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

