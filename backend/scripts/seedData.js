import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import Contact from '../models/Contact.js';
import Newsletter from '../models/Newsletter.js';
import { PRODUCTS_DATA } from '../../src/data/productsData.js';

dotenv.config();

const INITIAL_CATEGORIES = [
  {
    slug: 'engagement-bridal',
    name: 'Engagement & Bridal',
    eyebrow: 'SACRED VOWS & FOREVER HEIRLOOMS',
    heading: 'Forever Begins Here',
    subtitle: "Discover exceptional engagement rings and bridal creations for life's most beautiful moments.",
    badge: 'BRIDAL HIGH COUTURE',
    subCategories: [
      'Engagement Rings',
      'Solitaire Rings',
      'Wedding Bands',
      'Bridal Diamond Necklaces',
      'Bridal Earrings',
      'Complete Bridal Jewellery Sets'
    ],
    order: 1
  },
  {
    slug: 'watches',
    name: 'Watches',
    eyebrow: 'HAUTE HORLOGERIE ATELIER',
    heading: 'Horology of Distinction',
    subtitle: 'Mastercrafted Swiss calibres and Place Vendôme diamond horlogerie designed for timeless presence.',
    badge: 'SWISS CHRONOMETRY',
    subCategories: [
      "Men's Watches",
      "Women's Watches",
      'Classic Watches',
      'Modern Watches',
      'Luxury Diamond Watches'
    ],
    order: 2
  },
  {
    slug: 'jewellery',
    name: 'Jewellery',
    eyebrow: 'PRECIOUS METALS & ICONIC SILHOUETTES',
    heading: 'Exquisite Creations in Gold & Platinum',
    subtitle: 'Sculpted by master artisans from pure precious metals and radiant accents for everyday grandeur.',
    badge: 'MAISON ARCHIVE',
    subCategories: [
      'Gold Jewellery',
      'Silver Jewellery',
      'Platinum Jewellery',
      'Earrings',
      'Necklaces',
      'Bracelets',
      'Rings'
    ],
    order: 3
  },
  {
    slug: 'diamond-jewellery',
    name: 'Diamond Jewellery',
    eyebrow: 'INCANDESCENT FIRE & CERTIFIED BRILLIANCE',
    heading: 'Pure Brilliance, Sculpted to Perfection',
    subtitle: 'Conflict-free diamonds cut with mathematical precision, hand-set into heirloom high-jewellery masterpieces.',
    badge: 'PARISIAN HIGH JEWELLERY',
    subCategories: [
      'Diamond Rings',
      'Diamond Necklaces',
      'Diamond Earrings',
      'Diamond Bracelets'
    ],
    order: 4
  }
];

const INITIAL_PRODUCTS = [
  {
    productId: 'EB-01',
    name: 'Seraphina Oval Solitaire Parure',
    category: 'engagement-bridal',
    subCategory: 'Engagement Rings',
    price: 1250000,
    rating: 5.0,
    reviewsCount: 18,
    tag: 'Bespoke Bridal',
    metal: '18K White Gold',
    gemstone: 'De Beers Flawless Diamond',
    caratWeight: '2.50 Carats',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85',
    fallbackImage: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=85',
    description: 'A breathtaking 2.50-carat oval brilliant diamond set upon an incandescent micro-pavé band of 18k white gold.',
    isAvailable: true
  },
  {
    productId: 'EB-02',
    name: 'Aurelia Emerald-Cut Solitaire',
    category: 'engagement-bridal',
    subCategory: 'Solitaire Rings',
    price: 1890000,
    rating: 4.9,
    reviewsCount: 14,
    tag: 'Atelier Signature',
    metal: '950 Platinum',
    gemstone: 'Type IIa Natural Diamond',
    caratWeight: '3.10 Carats',
    image: 'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=800&q=85',
    fallbackImage: 'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?auto=format&fit=crop&w=800&q=85',
    description: 'An architectural stepped emerald-cut diamond mounted on pure 950 platinum with tapered baguette diamond flanks.',
    isAvailable: true
  },
  {
    productId: 'W-01',
    name: 'Place Vendôme Tourbillon Automatic',
    category: 'watches',
    subCategory: "Men's Watches",
    price: 3450000,
    rating: 5.0,
    reviewsCount: 9,
    tag: 'Haute Horlogerie',
    metal: '18K Rose Gold',
    gemstone: 'Baguette Diamonds Bezel',
    caratWeight: '4.20 Carats',
    image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=85',
    fallbackImage: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=800&q=85',
    description: 'Swiss-crafted flying tourbillon movement encased in hand-polished 18k rose gold with invisible baguette bezel.',
    isAvailable: true
  },
  {
    productId: 'DJ-01',
    name: 'Aurora Diamond River Collier',
    category: 'diamond-jewellery',
    subCategory: 'Diamond Necklaces',
    price: 2850000,
    rating: 5.0,
    reviewsCount: 22,
    tag: 'Masterpiece',
    metal: '18K White Gold',
    gemstone: 'Flawless Brilliants',
    caratWeight: '14.8 Carats',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85',
    fallbackImage: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85',
    description: 'A fluid cascading river of certified round brilliant diamonds draped seamlessly across the collarbone.',
    isAvailable: true
  },
  {
    productId: 'J-01',
    name: 'Sovereign 18K Yellow Gold Torque Bangle',
    category: 'jewellery',
    subCategory: 'Bracelets',
    price: 680000,
    rating: 4.8,
    reviewsCount: 16,
    tag: 'Iconic Maison',
    metal: '18K Yellow Gold',
    gemstone: 'Cabochon Rubies',
    caratWeight: '1.20 Carats',
    image: 'https://images.unsplash.com/photo-1611591475102-4ab8c4d116c3?auto=format&fit=crop&w=800&q=85',
    fallbackImage: 'https://images.unsplash.com/photo-1611591475102-4ab8c4d116c3?auto=format&fit=crop&w=800&q=85',
    description: 'Hand-hammered 18k yellow gold sculpted cuff tipped with fine Burmese cabochon rubies.',
    isAvailable: true
  }
];

const INITIAL_REVIEWS = [
  {
    name: 'Eleanor de Valois',
    location: 'Paris, France',
    pieceAcquired: 'The Seraphina Oval Halo Engagement Ring',
    metal: '18K White Gold & 2.20ct Diamond',
    rating: 5,
    date: 'October 2026',
    feedback:
      'The Seraphina oval ring completely surpassed our highest expectations. The fire and scintillation under natural light are mesmerizing.',
    isApproved: true,
    demoLabel: 'Demo Review'
  },
  {
    name: 'Devina & Arjun Mehta',
    location: 'Mumbai, India',
    pieceAcquired: 'The Imperial Maharani Grand Bridal Suite',
    metal: '18K Champagne Gold & Platinum',
    rating: 5,
    date: 'September 2026',
    feedback:
      'Commissioning our bespoke bridal parure was a masterclass in personalized luxury. The virtual consultation allowed us to examine the diamonds under 4K magnification.',
    isApproved: true,
    demoLabel: 'Demo Review'
  },
  {
    name: 'Lady Genevieve Hastings',
    location: 'Geneva, Switzerland',
    pieceAcquired: 'Place Vendôme Tourbillon Automatic',
    metal: '18K Rose Gold & Baguette Bezel',
    rating: 5,
    date: 'November 2026',
    feedback:
      'An exceptional timepiece of extraordinary craftsmanship. Precision and elegance unite seamlessly.',
    isApproved: false, // Pending review for admin to approve!
    demoLabel: 'Pending Atelier Approval'
  }
];

const INITIAL_CONTACTS = [
  {
    name: 'Princess Claire de Montmirail',
    email: 'claire.montmirail@heritage-lux.fr',
    phone: '+33 6 12 34 56 78',
    subject: 'Bespoke Parure Consultation',
    message: 'We are requesting a private salon appointment at Place Vendôme next Thursday to discuss a customized bridal parure with emeralds.',
    isRead: false
  },
  {
    name: 'Vikram Singhania',
    email: 'vikram.singhania@apexcapital.in',
    phone: '+91 98200 12345',
    subject: 'Acquisition Inquiry for Aurora Collier',
    message: 'Inquiring regarding availability and insured dispatch to Mumbai for the Aurora Diamond River Collier.',
    isRead: true
  }
];

const INITIAL_NEWSLETTERS = [
  { email: 'collector.paris@hauteart.fr' },
  { email: 'gemology.london@curatedfine.co.uk' },
  { email: 'ananya.sharma@vogueindia.com' }
];

const seedAll = async () => {
  try {
    await connectDB();

    console.log('🌱 Starting JEA Database Seeding...');

    // Seed Categories
    for (const cat of INITIAL_CATEGORIES) {
      await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true, new: true });
    }
    console.log(`✅ Seeded ${INITIAL_CATEGORIES.length} jewellery categories.`);

    // Seed Curated Luxury Products Catalog
    const ALL_CATALOG_PRODUCTS = [
      ...INITIAL_PRODUCTS,
      ...PRODUCTS_DATA.map((p) => ({
        productId: p.id,
        name: p.name,
        category: p.category,
        subCategory: p.subCategory,
        price: p.price,
        rating: p.rating || 5.0,
        reviewsCount: p.reviewsCount || 0,
        tag: p.tag || '',
        metal: p.metal || '',
        gemstone: p.gemstone || '',
        caratWeight: p.caratWeight || '',
        image: p.image,
        fallbackImage: p.fallbackImage || p.image,
        description: p.description || '',
        specs: p.specs || {},
        isAvailable: true
      }))
    ];

    for (const prod of ALL_CATALOG_PRODUCTS) {
      await Product.findOneAndUpdate({ productId: prod.productId }, prod, { upsert: true, new: true });
    }
    console.log(`✅ Seeded ${ALL_CATALOG_PRODUCTS.length} curated luxury products.`);

    // Seed Reviews
    const existingReviewsCount = await Review.countDocuments();
    if (existingReviewsCount === 0) {
      await Review.insertMany(INITIAL_REVIEWS);
      console.log(`✅ Seeded ${INITIAL_REVIEWS.length} initial reviews.`);
    }

    // Seed Contacts
    const existingContactsCount = await Contact.countDocuments();
    if (existingContactsCount === 0) {
      await Contact.insertMany(INITIAL_CONTACTS);
      console.log(`✅ Seeded ${INITIAL_CONTACTS.length} contact inquiries.`);
    }

    // Seed Newsletters
    for (const sub of INITIAL_NEWSLETTERS) {
      await Newsletter.findOneAndUpdate({ email: sub.email }, sub, { upsert: true, new: true });
    }
    console.log(`✅ Seeded ${INITIAL_NEWSLETTERS.length} newsletter subscribers.`);

    console.log('✨ Database seeding completed successfully!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`❌ Seeding Error: ${error.message}`);
    process.exit(1);
  }
};

seedAll();

