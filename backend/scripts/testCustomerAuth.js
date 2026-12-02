import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Customer from '../models/Customer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const BASE_URL = (process.env.API_BASE_URL || 'http://localhost:5000').replace(/\/+$/, '');

const runTests = async () => {
  let passed = 0;
  let failed = 0;

  const assert = (condition, msg) => {
    if (condition) {
      console.log(`  ✅ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${msg}`);
      failed++;
    }
  };

  const testEmail = `test.customer.${Date.now()}@example.com`;
  const testPassword = 'LuxuryPassword2026!';
  let customerToken = null;
  let adminToken = null;

  try {
    console.log(`\n🔍 --- TESTING CUSTOMER & ADMIN AUTHENTICATION APIs (${BASE_URL}) ---\n`);

    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 });

    // 1. Health Check
    const resHealth = await fetch(`${BASE_URL}/api/health`);
    assert(resHealth.status === 200, 'GET /api/health returns 200');

    // 2. Register validation checks
    const resRegMissing = await fetch(`${BASE_URL}/api/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    assert(resRegMissing.status === 400, 'POST /api/customers/register rejects missing fields with 400');

    const resRegShortPwd = await fetch(`${BASE_URL}/api/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Clara Vance', email: testEmail, password: 'short' })
    });
    assert(resRegShortPwd.status === 400, 'POST /api/customers/register rejects password < 8 chars with 400');

    const resRegBadEmail = await fetch(`${BASE_URL}/api/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Clara Vance', email: 'not-an-email', password: testPassword })
    });
    assert(resRegBadEmail.status === 400, 'POST /api/customers/register rejects invalid email with 400');

    // 3. Valid Customer Registration
    const resReg = await fetch(`${BASE_URL}/api/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Lady Clara Vance',
        email: testEmail,
        password: testPassword,
        phone: '+91 98200 12345'
      })
    });
    const dataReg = await resReg.json();
    assert(
      resReg.status === 201 &&
        dataReg.success === true &&
        Boolean(dataReg.token) &&
        dataReg.customer?.email === testEmail &&
        dataReg.customer?.password === undefined,
      'POST /api/customers/register creates customer, returns JWT, and omits password'
    );

    // 4. Verify bcrypt hash in MongoDB
    const storedCustomer = await Customer.findOne({ email: testEmail }).select('+password');
    assert(
      Boolean(storedCustomer) &&
        storedCustomer.password !== testPassword &&
        storedCustomer.password.startsWith('$2'),
      'Customer password is securely hashed with bcrypt in MongoDB'
    );

    // 5. Duplicate Email Check
    const resDup = await fetch(`${BASE_URL}/api/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate User',
        email: testEmail.toUpperCase(),
        password: testPassword
      })
    });
    assert(resDup.status === 409, 'POST /api/customers/register rejects duplicate email with 409');

    // 6. Customer Login Error Cases
    const resLoginWrong = await fetch(`${BASE_URL}/api/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail, password: 'WrongPassword99!' })
    });
    assert(resLoginWrong.status === 401, 'POST /api/customers/login rejects wrong password with 401');

    const resLoginMissing = await fetch(`${BASE_URL}/api/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    assert(resLoginMissing.status === 400, 'POST /api/customers/login rejects missing password with 400');

    // 7. Valid Customer Login
    const resLogin = await fetch(`${BASE_URL}/api/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail.toUpperCase(), password: testPassword })
    });
    const dataLogin = await resLogin.json();
    customerToken = dataLogin.token;
    assert(
      resLogin.status === 200 &&
        dataLogin.success === true &&
        Boolean(customerToken) &&
        dataLogin.customer?.email === testEmail &&
        dataLogin.customer?.password === undefined,
      'POST /api/customers/login authenticates customer and returns JWT'
    );

    // 8. Profile Route Protection
    const resProfNoAuth = await fetch(`${BASE_URL}/api/customers/profile`);
    assert(resProfNoAuth.status === 401, 'GET /api/customers/profile rejects unauthenticated request with 401');

    const resProfBadToken = await fetch(`${BASE_URL}/api/customers/profile`, {
      headers: { Authorization: 'Bearer invalid.jwt.token' }
    });
    assert(resProfBadToken.status === 401, 'GET /api/customers/profile rejects invalid JWT with 401');

    // 9. Valid Customer Profile Fetch
    const resProf = await fetch(`${BASE_URL}/api/customers/profile`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    const dataProf = await resProf.json();
    assert(
      resProf.status === 200 &&
        dataProf.success === true &&
        dataProf.customer?.email === testEmail &&
        dataProf.customer?.name === 'Lady Clara Vance' &&
        dataProf.customer?.password === undefined,
      'GET /api/customers/profile returns authenticated customer profile'
    );

    // 10. Customer Profile Update
    const resProfUpdate = await fetch(`${BASE_URL}/api/customers/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`
      },
      body: JSON.stringify({
        name: 'Lady Clara Sterling',
        phone: '+33 1 42 68 55 55',
        address: {
          street: '14 Place Vendôme',
          city: 'Paris',
          state: 'Île-de-France',
          postalCode: '75001',
          country: 'France'
        }
      })
    });
    const dataProfUpdate = await resProfUpdate.json();
    assert(
      resProfUpdate.status === 200 &&
        dataProfUpdate.customer?.name === 'Lady Clara Sterling' &&
        dataProfUpdate.customer?.address?.city === 'Paris',
      'PUT /api/customers/profile updates customer name, phone, and address'
    );

    // 11. Existing Admin Auth Unchanged & Role Isolation
    const resAdminLogin = await fetch(`${BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: process.env.ADMIN_DEFAULT_EMAIL || 'admin@jea-hautejoaillerie.com',
        password: process.env.ADMIN_DEFAULT_PASSWORD || 'Admin@JEA2026!Vendome'
      })
    });
    const dataAdminLogin = await resAdminLogin.json();
    adminToken = dataAdminLogin.token;
    assert(resAdminLogin.status === 200 && Boolean(adminToken), 'POST /api/admin/login remains functional');

    const resAdminMe = await fetch(`${BASE_URL}/api/admin/me`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(resAdminMe.status === 200, 'GET /api/admin/me remains functional with admin JWT');

    const resCustomerOnAdmin = await fetch(`${BASE_URL}/api/admin/me`, {
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assert(resCustomerOnAdmin.status === 401, 'Customer JWT is rejected on /api/admin/me');

    const resAdminOnCustomer = await fetch(`${BASE_URL}/api/customers/profile`, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert(resAdminOnCustomer.status === 401, 'Admin JWT is rejected on /api/customers/profile');

    // 12. Existing Public Endpoints Smoke Check
    const [resProd, resCat, resRev] = await Promise.all([
      fetch(`${BASE_URL}/api/products`),
      fetch(`${BASE_URL}/api/categories`),
      fetch(`${BASE_URL}/api/reviews`)
    ]);
    assert(resProd.status === 200 && resCat.status === 200 && resRev.status === 200, 'Existing public endpoints (/products, /categories, /reviews) remain operational');

    // 13. Customer Logout
    const resLogout = await fetch(`${BASE_URL}/api/customers/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${customerToken}` }
    });
    assert(resLogout.status === 200, 'POST /api/customers/logout returns 200');

    console.log(`\n🎉 TEST SUMMARY: ${passed} passed, ${failed} failed.\n`);
    process.exitCode = failed > 0 ? 1 : 0;
  } catch (error) {
    console.error('Test suite failed with error:', error);
    process.exitCode = 1;
  } finally {
    await Customer.deleteOne({ email: testEmail }).catch(() => {});
    await mongoose.disconnect().catch(() => {});
  }
};

runTests();
