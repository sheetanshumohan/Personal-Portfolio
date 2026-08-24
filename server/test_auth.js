const BASE_URL = 'http://localhost:5000/api';

async function runAuthTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING PHASE 2: AUTHENTICATION AUTOMATED TESTS');
  console.log('====================================================\n');

  let sessionCookie = '';
  let token = '';

  // Test 1: Invalid email format validation
  console.log('TEST 1: Input Validation (Invalid Email)');
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email', password: 'password123' }),
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log(`Response: ${JSON.stringify(data)}`);
    if (res.status === 400) {
      console.log('✅ TEST 1 PASSED: Correctly caught invalid input format\n');
    } else {
      console.error('❌ TEST 1 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 1 ERROR:', err.message, '\n');
  }

  // Test 2: Invalid password
  console.log('TEST 2: Invalid Password Credentials');
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'kushagarwal882@gmail.com',
        password: 'WrongPassword999!',
      }),
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log(`Response: ${JSON.stringify(data)}`);
    if (res.status === 401) {
      console.log('✅ TEST 2 PASSED: Correctly rejected invalid password\n');
    } else {
      console.error('❌ TEST 2 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 2 ERROR:', err.message, '\n');
  }

  // Test 3: Valid Admin Login
  console.log('TEST 3: Valid Administrator Login');
  try {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'kushagarwal882@gmail.com',
        password: 'Admin@Portfolio2026',
      }),
    });
    const data = await res.json();
    const setCookie = res.headers.get('set-cookie');
    console.log(`Status: ${res.status}`);
    console.log(`Set-Cookie Header: ${setCookie}`);
    console.log(`User Name: ${data.data?.user?.name}`);
    console.log(`User Email: ${data.data?.user?.email}`);
    console.log(`User Role: ${data.data?.user?.role}`);
    console.log(`Password Exposed?: ${data.data?.user?.password === undefined ? 'NO (Secure)' : 'YES (Leak)'}`);

    if (res.status === 200 && data.data?.token && setCookie) {
      token = data.data.token;
      sessionCookie = setCookie.split(';')[0];
      console.log('✅ TEST 3 PASSED: Successfully authenticated & received cookie/JWT\n');
    } else {
      console.error('❌ TEST 3 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 3 ERROR:', err.message, '\n');
  }

  // Test 4: Protected /api/auth/me without auth
  console.log('TEST 4: Protected /api/auth/me without authentication');
  try {
    const res = await fetch(`${BASE_URL}/auth/me`);
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log(`Response: ${JSON.stringify(data)}`);
    if (res.status === 401) {
      console.log('✅ TEST 4 PASSED: Correctly blocked unauthorized access\n');
    } else {
      console.error('❌ TEST 4 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 4 ERROR:', err.message, '\n');
  }

  // Test 5: Protected /api/auth/me with session cookie
  console.log('TEST 5: Protected /api/auth/me with HTTP-only session cookie');
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: {
        Cookie: sessionCookie,
      },
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log(`Session User: ${data.data?.email} (${data.data?.role})`);
    if (res.status === 200 && data.data?.email === 'kushagarwal882@gmail.com') {
      console.log('✅ TEST 5 PASSED: Session cookie successfully verified\n');
    } else {
      console.error('❌ TEST 5 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 5 ERROR:', err.message, '\n');
  }

  // Test 6: Protected /api/auth/me with Bearer token header
  console.log('TEST 6: Protected /api/auth/me with Authorization Bearer header');
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await res.json();
    console.log(`Status: ${res.status}`);
    console.log(`Session User: ${data.data?.email} (${data.data?.role})`);
    if (res.status === 200 && data.data?.email === 'kushagarwal882@gmail.com') {
      console.log('✅ TEST 6 PASSED: Bearer token header successfully verified\n');
    } else {
      console.error('❌ TEST 6 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 6 ERROR:', err.message, '\n');
  }

  // Test 7: Admin Logout
  console.log('TEST 7: Admin Logout');
  try {
    const res = await fetch(`${BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: sessionCookie,
      },
    });
    const data = await res.json();
    const setCookie = res.headers.get('set-cookie');
    console.log(`Status: ${res.status}`);
    console.log(`Clear Cookie: ${setCookie}`);
    if (res.status === 200) {
      console.log('✅ TEST 7 PASSED: Logout successfully cleared cookie\n');
    } else {
      console.error('❌ TEST 7 FAILED\n');
    }
  } catch (err) {
    console.error('❌ TEST 7 ERROR:', err.message, '\n');
  }

  console.log('====================================================');
  console.log('🎉 ALL PHASE 2 AUTHENTICATION TESTS COMPLETED');
  console.log('====================================================');
}

runAuthTests();
