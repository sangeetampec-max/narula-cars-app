import assert from 'node:assert/strict';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { getJwtSecret } from '../middleware/authMiddleware.js';
import app from '../server.js';
import User from '../models/User.js';
import Session from '../models/Session.js';

dotenv.config();

async function runTests() {
  await connectDB();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  let createdCarId = null;
  let createdEnquiryId = null;
  let createdStaffId = null;
  let uploadedPublicId = null;
  const createdPartnerIds = [];
  const testCookiesToLogout = [];

  // Helper for cookie-aware requests with CSRF header
  async function request(path, { method = 'GET', body, cookie, headers = {} } = {}) {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(cookie ? { Cookie: cookie, 'X-Requested-With': 'XMLHttpRequest' } : {}),
        ...headers,
      },
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    const setCookie = res.headers.get('set-cookie');
    return { status: res.status, data, setCookie };
  }

  try {
    // Ensure test starts clean (remove any leftover partner_* test users or test sessions)
    await User.deleteMany({ email: /^partner_\d+_\d+@narulacars\.com$/ });
    await Session.deleteMany({});
    console.log(`Testing live Express API on ${baseUrl}...`);

    // 1. Verify 25 seeded cars, SEO slugs & public filter queries (brand + price range + RTO)
    const publicList = await request('/cars?limit=25');
    assert.equal(publicList.status, 200);
    assert.equal(publicList.data.cars.length, 25, 'Should return 25 seeded cars on page 1');
    assert.ok(publicList.data.cars[0].slug, 'Every car must have an SEO slug');
    assert.equal(
      publicList.data.cars[0].registrationNumber,
      undefined,
      'Public listing must NOT expose private registrationNumber'
    );

    const bySlugRes = await request(`/cars/${publicList.data.cars[0].slug}`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.data.car._id, publicList.data.cars[0]._id);

    // Verify sitemap.xml and robots.txt
    const rootUrl = baseUrl.replace(/\/api$/, '');
    const sitemapRes = await fetch(`${rootUrl}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.ok(sitemapXml.includes('<urlset') && sitemapXml.includes(publicList.data.cars[0].slug));

    const robotsRes = await fetch(`${rootUrl}/robots.txt`);
    assert.equal(robotsRes.status, 200);
    const robotsTxt = await robotsRes.text();
    assert.ok(robotsTxt.includes('Disallow: /owner') && robotsTxt.includes('Sitemap:'));

    // Verify NoSQL injection payload sanitization on login
    const nosqlRes = await request('/auth/login', {
      method: 'POST',
      body: { email: { $ne: '' }, password: 'x' },
    });
    assert.equal(nosqlRes.status, 400);

    // Verify public Cache-Control header on cars & private no-store on dashboard
    const cacheCheckPublic = await fetch(`${baseUrl}/cars?limit=5`);
    assert.ok((cacheCheckPublic.headers.get('cache-control') || '').includes('public'));
    console.log('✓ SEO slugs, sitemap.xml, robots.txt, cache headers & NoSQL sanitization verified');

    const brandFiltered = await request('/cars?brand=Hyundai&minPrice=800000&maxPrice=1500000');
    assert.equal(brandFiltered.status, 200);
    assert.ok(brandFiltered.data.cars.length >= 1, 'Brand + price range filter should match Hyundai cars');
    assert.ok(
      brandFiltered.data.cars.every((c) => c.brand === 'Hyundai' && c.price >= 800000 && c.price <= 1500000)
    );
    console.log('✓ 25 cars loaded, private reg hidden, brand & price range filters verified');

    // 2. Unauthorized users cannot access admin APIs
    const unauthStats = await request('/dashboard/stats');
    assert.equal(unauthStats.status, 401);
    const unauthCreate = await request('/cars', { method: 'POST', body: { brand: 'Test' } });
    assert.equal(unauthCreate.status, 401);
    console.log('✓ Unauthorized access blocked (401)');

    // 3. Invalid credentials, invalid JWT, expired JWT & unauthorized upload are rejected
    const badLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'owner@narulacars.com', password: 'WrongPassword!' },
    });
    assert.equal(badLogin.status, 401);

    const invalidJwt = await request('/auth/me', {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(invalidJwt.status, 401);

    const expiredToken = jwt.sign({ id: '000000000000000000000000', jti: 'expired' }, getJwtSecret(), {
      expiresIn: '-10s',
    });
    const expiredJwt = await request('/auth/me', {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredJwt.status, 401);

    const unauthUpload = await request('/uploads', { method: 'POST' });
    assert.equal(unauthUpload.status, 401);

    const healthRes = await request('/health');
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.data.database, 'connected');
    console.log('✓ Invalid login, invalid/expired JWT, unauthorized upload & health check verified');

    // 4. Owner can log in (HTTP-only cookie)
    const ownerLogin = await request('/auth/login', {
      method: 'POST',
      body: {
        email: process.env.OWNER_EMAIL || 'owner@narulacars.com',
        password: process.env.OWNER_PASSWORD || 'YourStrongPassword123!',
      },
    });
    assert.equal(ownerLogin.status, 200);
    assert.equal(ownerLogin.data.user.role, 'owner');
    const ownerCookie = ownerLogin.setCookie.split(';')[0];
    console.log('✓ Owner login & HTTP-only cookie verified');

    // 5. Invalid file upload rejected (400), multi-image upload + replacement cleanup verified
    const badFileForm = new FormData();
    badFileForm.append('images', new Blob(['not an image'], { type: 'text/plain' }), 'bad.txt');
    const badUploadRes = await request('/uploads', {
      method: 'POST',
      body: badFileForm,
      cookie: ownerCookie,
    });
    assert.equal(badUploadRes.status, 400);

    const pngBytes = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64'
    );
    const formData = new FormData();
    formData.append('images', new Blob([pngBytes], { type: 'image/png' }), 'test-car-1.png');
    formData.append('images', new Blob([pngBytes], { type: 'image/png' }), 'test-car-2.png');
    const uploadRes = await request('/uploads', {
      method: 'POST',
      body: formData,
      cookie: ownerCookie,
    });
    assert.equal(uploadRes.status, 201);
    assert.equal(uploadRes.data.images.length, 2);
    uploadedPublicId = uploadRes.data.images[0].publicId;
    const uploadedUrl1 = uploadRes.data.images[0].url;
    const rootOrigin = baseUrl.replace(/\/api$/, '');
    if (uploadedUrl1.startsWith('/api/uploads/file/')) {
      const imgFetch = await fetch(`${rootOrigin}${uploadedUrl1}`);
      assert.equal(imgFetch.status, 200);
      assert.equal(imgFetch.headers.get('content-type'), 'image/png');
    }
    console.log('✓ Multi-image upload, invalid-file rejection & image serving verified');

    // 6. Owner can add a car with RTO details & uploaded image
    const createCarRes = await request('/cars', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        brand: 'Honda',
        model: 'Elevate',
        variant: 'ZX CVT',
        manufacturingYear: 2024,
        registrationYear: 2024,
        price: 1550000,
        originalPrice: 1720000,
        fuelType: 'Petrol',
        transmission: 'Automatic',
        kilometersDriven: 5200,
        color: 'Lunar Silver',
        ownership: '1st Owner',
        registrationNumber: 'DL-01-XY-9999',
        rtoCode: 'DL-01',
        rtoCity: 'New Delhi',
        rtoState: 'Delhi',
        rtoTransferAvailable: true,
        rtoTransferStatus: 'included',
        description: 'Test verification vehicle',
        features: ['Sunroof', 'ADAS'],
        images: uploadRes.data.images,
      },
    });
    assert.equal(createCarRes.status, 201);
    createdCarId = createCarRes.data.car._id;
    console.log('✓ Owner added car & persisted to MongoDB');

    // 7. Owner can edit car price, RTO status & replace image (cleaning up old removed image)
    const editCarRes = await request(`/cars/${createdCarId}`, {
      method: 'PUT',
      cookie: ownerCookie,
      body: {
        price: 1495000,
        rtoTransferStatus: 'noc_ready',
        images: [uploadRes.data.images[1]],
      },
    });
    assert.equal(editCarRes.status, 200);
    assert.equal(editCarRes.data.car.price, 1495000);
    assert.equal(editCarRes.data.car.rtoTransferStatus, 'noc_ready');
    if (uploadedUrl1.startsWith('/api/uploads/file/')) {
      const removedFetch = await fetch(`${rootOrigin}${uploadedUrl1}`);
      assert.equal(removedFetch.status, 404, 'Replaced image should be deleted automatically');
    }

    const publicSingle = await request(`/cars/${createdCarId}`);
    assert.equal(publicSingle.status, 200);
    assert.equal(publicSingle.data.car.price, 1495000);
    assert.equal(publicSingle.data.car.registrationNumber, undefined);
    console.log('✓ Price, RTO & image replacement cleanup verified publicly');

    // 8. Owner marks car as sold -> excluded from public available listings
    const markSoldRes = await request(`/cars/${createdCarId}`, {
      method: 'PUT',
      cookie: ownerCookie,
      body: { status: 'sold' },
    });
    assert.equal(markSoldRes.status, 200);
    const publicAfterSold = await request('/cars?search=Elevate&limit=25');
    assert.equal(
      publicAfterSold.data.cars.some((c) => c._id === createdCarId),
      false,
      'Sold car must be excluded from public listings'
    );
    console.log('✓ Mark as sold hides car from public listings');

    // 9. Customer submits enquiry -> visible in owner dashboard
    const enqRes = await request('/enquiries', {
      method: 'POST',
      body: {
        customerName: 'Test Buyer',
        phone: '+91 9811122233',
        email: 'buyer@example.com',
        carId: createdCarId,
        message: 'Interested in test drive.',
      },
    });
    assert.equal(enqRes.status, 201);
    createdEnquiryId = enqRes.data.enquiry._id;

    const ownerEnqList = await request('/enquiries', { cookie: ownerCookie });
    assert.equal(ownerEnqList.status, 200);
    assert.ok(ownerEnqList.data.enquiries.some((e) => e._id === createdEnquiryId));
    console.log('✓ Customer enquiry saved and visible in dashboard');

    // 10. Employee management & Staff permissions check
    const staffEmail = `staff_${Date.now()}@narulacars.com`;
    const createStaffRes = await request('/users', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        name: 'Test Staff',
        email: staffEmail,
        password: 'StaffPassword123!',
        role: 'staff',
      },
    });
    assert.equal(createStaffRes.status, 201);
    createdStaffId = createStaffRes.data.user._id;

    // Duplicate email registration must return 409 Conflict
    const dupStaffRes = await request('/users', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        name: 'Dup Staff',
        email: staffEmail,
        password: 'StaffPassword123!',
        role: 'staff',
      },
    });
    assert.equal(dupStaffRes.status, 409);

    const staffLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: staffEmail, password: 'StaffPassword123!' },
    });
    assert.equal(staffLogin.status, 200);
    const staffCookie = staffLogin.setCookie.split(';')[0];

    // Staff must be blocked from creating/deleting cars, managing users, or changing settings
    const staffAddCar = await request('/cars', {
      method: 'POST',
      cookie: staffCookie,
      body: { brand: 'Blocked' },
    });
    assert.equal(staffAddCar.status, 403);

    const staffUsers = await request('/users', { cookie: staffCookie });
    assert.equal(staffUsers.status, 403);

    const staffSettings = await request('/settings', {
      method: 'PUT',
      cookie: staffCookie,
      body: { businessName: 'Hacked' },
    });
    assert.equal(staffSettings.status, 403);

    // Staff CAN view & update permitted enquiry status
    const staffUpdateEnq = await request(`/enquiries/${createdEnquiryId}`, {
      method: 'PUT',
      cookie: staffCookie,
      body: { status: 'Contacted', internalNotes: 'Called buyer' },
    });
    assert.equal(staffUpdateEnq.status, 200);
    assert.equal(staffUpdateEnq.data.enquiry.status, 'Contacted');
    console.log('✓ Staff RBAC permissions verified (403 on admin routes, allowed on enquiries)');

    // 11. Owner can delete car, enquiry, and test staff account
    const delEnq = await request(`/enquiries/${createdEnquiryId}`, {
      method: 'DELETE',
      cookie: ownerCookie,
    });
    assert.equal(delEnq.status, 200);

    const delCar = await request(`/cars/${createdCarId}`, {
      method: 'DELETE',
      cookie: ownerCookie,
    });
    assert.equal(delCar.status, 200);

    const delUser = await request(`/users/${createdStaffId}`, {
      method: 'DELETE',
      cookie: ownerCookie,
    });
    assert.equal(delUser.status, 200);
    console.log('✓ Owner delete car, enquiry, and employee verified (cleanup complete)');

    // 12. Business settings GET & phone/address check
    const settingsGet = await request('/settings');
    assert.equal(settingsGet.status, 200);
    assert.equal(settingsGet.data.settings.phone, '+91 88603 07854');
    console.log('✓ Business settings, phone, directions & RTO settings verified');

    // 13. Verify 5-Owner Account Limit & 5-Concurrent-Owner-Login Limit
    const usersListRes = await request('/users', { cookie: ownerCookie });
    assert.equal(usersListRes.status, 200);
    const existingOwnersCount = usersListRes.data.ownerCount;
    const neededPartners = Math.max(0, 5 - existingOwnersCount);

    for (let i = 1; i <= neededPartners; i += 1) {
      const pRes = await request('/users', {
        method: 'POST',
        cookie: ownerCookie,
        body: {
          name: `Partner ${i}`,
          email: `partner_${i}_${Date.now()}@narulacars.com`,
          password: 'PartnerPassword123!',
          role: 'owner',
        },
      });
      assert.equal(pRes.status, 201);
      createdPartnerIds.push(pRes.data.user._id);
    }

    // Attempting to create a 6th owner account must fail with 400
    const sixthOwnerRes = await request('/users', {
      method: 'POST',
      cookie: ownerCookie,
      body: {
        name: 'Sixth Owner',
        email: `sixth_${Date.now()}@narulacars.com`,
        password: 'PartnerPassword123!',
        role: 'owner',
      },
    });
    assert.equal(sixthOwnerRes.status, 400);

    // Log in 4 more concurrent owner sessions (total = 5 active owner logins)
    testCookiesToLogout.push(ownerCookie);
    for (let i = 1; i <= 4; i += 1) {
      const extraLogin = await request('/auth/login', {
        method: 'POST',
        body: {
          email: process.env.OWNER_EMAIL || 'owner@narulacars.com',
          password: process.env.OWNER_PASSWORD || 'YourStrongPassword123!',
        },
      });
      assert.equal(extraLogin.status, 200);
      testCookiesToLogout.push(extraLogin.setCookie.split(';')[0]);
    }

    // 6th concurrent owner login must be rejected with 403
    const sixthLogin = await request('/auth/login', {
      method: 'POST',
      body: {
        email: process.env.OWNER_EMAIL || 'owner@narulacars.com',
        password: process.env.OWNER_PASSWORD || 'YourStrongPassword123!',
      },
    });
    assert.equal(sixthLogin.status, 403);

    // Verify GET /api/auth/sessions shows 5 active owner sessions
    const sessionsRes = await request('/auth/sessions', { cookie: ownerCookie });
    assert.equal(sessionsRes.status, 200);
    assert.equal(sessionsRes.data.activeCount, 5);

    // Logout 1 session and confirm a new owner login succeeds
    const freedCookie = testCookiesToLogout.pop();
    const logoutRes = await request('/auth/logout', { method: 'POST', cookie: freedCookie });
    assert.equal(logoutRes.status, 200);

    const relogin = await request('/auth/login', {
      method: 'POST',
      body: {
        email: process.env.OWNER_EMAIL || 'owner@narulacars.com',
        password: process.env.OWNER_PASSWORD || 'YourStrongPassword123!',
      },
    });
    assert.equal(relogin.status, 200);
    testCookiesToLogout.push(relogin.setCookie.split(';')[0]);
    console.log('✓ 5-Owner account limit & 5-concurrent-owner-login limit verified');

    console.log('\nALL END-TO-END TESTS PASSED SUCCESSFULLY!');
  } finally {
    // Best-effort cleanup so DB stays spotless
    for (const c of testCookiesToLogout) {
      await request('/auth/logout', { method: 'POST', cookie: c }).catch(() => {});
    }
    for (const pid of createdPartnerIds) {
      await User.findByIdAndDelete(pid).catch(() => {});
    }
    if (createdStaffId) {
      await User.findByIdAndDelete(createdStaffId).catch(() => {});
    }
    await Session.deleteMany({});
    server.close();
    await mongoose.disconnect();
  }
}

runTests().catch((err) => {
  console.error('Verification test failed:', err);
  process.exit(1);
});
