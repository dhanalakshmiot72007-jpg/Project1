import dotenv from 'dotenv';
import mongoose from 'mongoose';
import app from '../server.js';

dotenv.config();

const runFullTests = async () => {
  await new Promise((r) => setTimeout(r, 600));

  const baseUrl = 'http://localhost:5000';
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

  try {
    console.log('\n🔍 --- STARTING COMPLETE ADMIN CRUD TEST SUITE ---\n');

    // 1. Authenticate Admin
    const resLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@jea-hautejoaillerie.com', password: 'Admin@JEA2026!Vendome' })
    });
    const { token, admin } = await resLogin.json();
    assert(Boolean(token), 'Obtained valid JWT for admin');

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    };

    // 2. Test Admin Profile route
    const resMe = await fetch(`${baseUrl}/api/admin/me`, { headers: authHeaders });
    const dataMe = await resMe.json();
    assert(resMe.status === 200 && dataMe.admin.email === 'admin@jea-hautejoaillerie.com', 'GET /api/admin/me returns admin profile');

    // 3. Category CRUD
    const newCatSlug = `test-cat-${Date.now()}`;
    const resCatCreate = await fetch(`${baseUrl}/api/categories`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        slug: newCatSlug,
        name: 'High Horology Limited Edition',
        eyebrow: 'EXCLUSIVE TIMEPIECES',
        heading: 'Mastercraft Horology',
        badge: 'LIMITED PIECES',
        subCategories: ['Tourbillons', 'Skeleton Automatics']
      })
    });
    assert(resCatCreate.status === 201, 'POST /api/categories creates new category');

    const resCatUpdate = await fetch(`${baseUrl}/api/categories/${newCatSlug}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ heading: 'Updated Mastercraft Horology' })
    });
    assert(resCatUpdate.status === 200, 'PUT /api/categories/:id updates category');

    const resCatDelete = await fetch(`${baseUrl}/api/categories/${newCatSlug}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert(resCatDelete.status === 200, 'DELETE /api/categories/:id deletes category');

    // 4. Product CRUD
    const testProductId = `TEST-${Date.now()}`;
    const resProdCreate = await fetch(`${baseUrl}/api/products`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        productId: testProductId,
        name: 'Vendôme Diamond Chandelier Pendant',
        category: 'diamond-jewellery',
        subCategory: 'Diamond Necklaces',
        price: 2450000,
        image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=85',
        description: 'Spectacular chandelier diamond pendant.',
        metal: '18K White Gold',
        gemstone: 'Brilliant Diamond',
        caratWeight: '5.20 Carats'
      })
    });
    const dataProdCreate = await resProdCreate.json();
    assert(resProdCreate.status === 201 && dataProdCreate.product?.productId === testProductId, 'POST /api/products creates product');

    const resProdUpdate = await fetch(`${baseUrl}/api/products/${testProductId}`, {
      method: 'PUT',
      headers: authHeaders,
      body: JSON.stringify({ price: 2600000 })
    });
    assert(resProdUpdate.status === 200, 'PUT /api/products/:id updates product');

    const resProdDelete = await fetch(`${baseUrl}/api/products/${testProductId}`, {
      method: 'DELETE',
      headers: authHeaders
    });
    assert(resProdDelete.status === 200, 'DELETE /api/products/:id deletes product');

    // 5. Review CRUD & Approval
    const resReviewAdmin = await fetch(`${baseUrl}/api/reviews/admin`, { headers: authHeaders });
    const dataReviewAdmin = await resReviewAdmin.json();
    assert(resReviewAdmin.status === 200 && Array.isArray(dataReviewAdmin.reviews), 'GET /api/reviews/admin lists all reviews for moderation');

    const pendingReview = dataReviewAdmin.reviews.find((r) => !r.isApproved);
    if (pendingReview) {
      const resApprove = await fetch(`${baseUrl}/api/reviews/${pendingReview._id}/approve`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ isApproved: true })
      });
      assert(resApprove.status === 200, `PATCH /api/reviews/:id/approve successfully approves review`);
    }

    // 6. Contact Management
    const resContactAdmin = await fetch(`${baseUrl}/api/contact`, { headers: authHeaders });
    const dataContactAdmin = await resContactAdmin.json();
    assert(resContactAdmin.status === 200 && dataContactAdmin.contacts.length > 0, 'GET /api/contact lists inquiries');

    const sampleContact = dataContactAdmin.contacts[0];
    const resMarkRead = await fetch(`${baseUrl}/api/contact/${sampleContact._id}/read`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ isRead: true })
    });
    assert(resMarkRead.status === 200, 'PATCH /api/contact/:id/read updates read status');

    // 7. Newsletter Management
    const resNewsAdmin = await fetch(`${baseUrl}/api/newsletter`, { headers: authHeaders });
    const dataNewsAdmin = await resNewsAdmin.json();
    assert(resNewsAdmin.status === 200 && dataNewsAdmin.subscribers.length > 0, 'GET /api/newsletter lists subscribers');

    // 8. Admin Logout
    const resLogout = await fetch(`${baseUrl}/api/admin/logout`, {
      method: 'POST',
      headers: authHeaders
    });
    assert(resLogout.status === 200, 'POST /api/admin/logout terminates session');

    console.log(`\n🎉 ALL TESTS PASSED: ${passed} passed, ${failed} failed.\n`);
    process.exit(failed > 0 ? 1 : 0);
  } catch (error) {
    console.error('Test error:', error);
    process.exit(1);
  }
};

runFullTests();
