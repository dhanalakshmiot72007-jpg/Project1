import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Admin from '../models/Admin.js';
import { connectDB } from '../config/db.js';

dotenv.config();

/**
 * Secure Admin Account Creation CLI Utility
 * Usage:
 *   node scripts/createAdmin.js
 *   node scripts/createAdmin.js <email> <password> <name>
 */
const createInitialAdmin = async () => {
  try {
    await connectDB();

    const args = process.argv.slice(2);
    const email = (args[0] || process.env.ADMIN_DEFAULT_EMAIL || 'admin@jea-hautejoaillerie.com').toLowerCase().trim();
    const password = args[1] || process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@JEA2026!Vendome';
    const name = args[2] || process.env.ADMIN_DEFAULT_NAME || 'Place Vendôme Atelier Director';

    if (!email || !password) {
      console.error('❌ Error: Both admin email and password must be provided.');
      process.exit(1);
    }

    if (password.length < 8) {
      console.error('❌ Error: Password must be at least 8 characters long.');
      process.exit(1);
    }

    let existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      console.log(`ℹ️  Admin with email '${email}' already exists. Updating credentials safely...`);
      existingAdmin.password = password; // Pre-save hook will hash with bcrypt
      existingAdmin.name = name;
      existingAdmin.role = 'superadmin';
      await existingAdmin.save();
      console.log(`✅ Administrator credentials updated securely for: ${email}`);
    } else {
      const newAdmin = new Admin({
        email,
        password, // Pre-save hook will hash with bcrypt
        name,
        role: 'superadmin'
      });

      await newAdmin.save();
      console.log(`🎉 New Administrator account created successfully!`);
      console.log(`   Email: ${email}`);
      console.log(`   Name:  ${name}`);
      console.log(`   Role:  superadmin`);
    }

    console.log(`🔐 Password has been hashed using bcrypt and stored securely.`);
    console.log(`👉 You may now log in via the Admin Portal at /#admin`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`❌ Admin Creation Failed: ${error.message}`);
    process.exit(1);
  }
};

createInitialAdmin();

