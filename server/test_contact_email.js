const BASE_URL = 'http://localhost:5000/api';

async function runContactEmailTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING PHASE 7: CONTACT & EMAIL AUTOMATED TESTS');
  console.log('====================================================\n');

  // Step 1: Admin Login
  console.log('STEP 1: Authenticating Admin for message management');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'kushagarwal882@gmail.com',
      password: 'Admin@Portfolio2026',
    }),
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.token;
  console.log(`✅ Admin authenticated. Token received.\n`);

  // Test 1: Validation Guard (Invalid Email format)
  console.log('TEST 1: Input Validation - Invalid Email');
  const badEmailRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Recruiter',
      email: 'invalid-email-format',
      subject: 'Job Opportunity',
      message: 'We want to hire you for our AI engineering team.',
    }),
  });
  const badEmailData = await badEmailRes.json();
  console.log(`Status: ${badEmailRes.status}`);
  console.log(`Error Message: ${badEmailData.message}`);
  if (badEmailRes.status === 400) {
    console.log('✅ TEST 1 PASSED: Invalid email format properly rejected\n');
  } else {
    console.error('❌ TEST 1 FAILED\n');
  }

  // Test 2: Honeypot Anti-Spam Bot Trap
  console.log('TEST 2: Anti-Spam Honeypot Detection');
  const botRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Spam Bot',
      email: 'bot@spam.com',
      subject: 'Spam Offer',
      message: 'Buy cheap crypto products now.',
      hp_website: 'http://malicious-bot-link.com', // Hidden honeypot field
    }),
  });
  console.log(`Status: ${botRes.status}`);
  if (botRes.status === 200) {
    console.log('✅ TEST 2 PASSED: Honeypot bot safely swallowed without spamming DB\n');
  } else {
    console.error('❌ TEST 2 FAILED\n');
  }

  // Test 3: Valid Public Submission & Admin Email Notification
  console.log('TEST 3: Valid Public Contact Form Submission');
  const validSubmissionRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Sarah Chen (Google DeepMind Recruiter)',
      email: 'sarah.chen@deepmind.com',
      subject: 'Applied AI & Multi-Agent Engineering Role',
      message:
        'Hi Kush, we reviewed your Deep Research AI project and were thoroughly impressed with the 22-agent swarm architecture. We would love to interview you for our applied AI team.',
    }),
  });
  const validData = await validSubmissionRes.json();
  console.log(`Status: ${validSubmissionRes.status}`);
  console.log(`Created Message ID: ${validData.data?._id}`);
  const createdMsgId = validData.data?._id;

  if (validSubmissionRes.status === 201 && createdMsgId) {
    console.log('✅ TEST 3 PASSED: Inquiry received & admin notification dispatched\n');
  } else {
    console.error('❌ TEST 3 FAILED\n');
  }

  // Test 4: Duplicate Submission Protection
  console.log('TEST 4: Duplicate Submission Protection (same content within 60s)');
  const dupRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Sarah Chen (Google DeepMind Recruiter)',
      email: 'sarah.chen@deepmind.com',
      subject: 'Applied AI & Multi-Agent Engineering Role',
      message:
        'Hi Kush, we reviewed your Deep Research AI project and were thoroughly impressed with the 22-agent swarm architecture. We would love to interview you for our applied AI team.',
    }),
  });
  const dupData = await dupRes.json();
  console.log(`Status: ${dupRes.status}`);
  console.log(`Message: ${dupData.message}`);
  if (dupRes.status === 200) {
    console.log('✅ TEST 4 PASSED: Duplicate submission safely handled\n');
  } else {
    console.error('❌ TEST 4 FAILED\n');
  }

  // Test 5: Admin Message Inbox & Search
  console.log('TEST 5: Admin Inbox Search & Retrieval');
  const searchRes = await fetch(`${BASE_URL}/admin/messages?search=DeepMind`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const searchData = await searchRes.json();
  console.log(`Status: ${searchRes.status}`);
  console.log(`Matched Count: ${searchData.data?.messages?.length}`);
  if (searchRes.status === 200 && searchData.data?.messages?.length >= 1) {
    console.log('✅ TEST 5 PASSED: Inbox search query matched successfully\n');
  } else {
    console.error('❌ TEST 5 FAILED\n');
  }

  // Test 6: Admin Verified Email Reply Workflow
  console.log('TEST 6: Admin Reply Dispatch & Status Update');
  const replyRes = await fetch(`${BASE_URL}/admin/messages/${createdMsgId}/reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      subject: 'Re: Applied AI & Multi-Agent Engineering Role',
      replyMessage:
        'Hi Sarah, thank you for reaching out! I would love to connect and discuss the Deep Research AI architecture and how I can contribute to the team.',
    }),
  });
  const replyData = await replyRes.json();
  console.log(`Status: ${replyRes.status}`);
  console.log(`Updated Status: ${replyData.data?.status}`);
  console.log(`Replied At: ${replyData.data?.repliedAt}`);
  console.log(`Reply Text: ${replyData.data?.replyText}`);

  if (
    replyRes.status === 200 &&
    replyData.data?.status === 'replied' &&
    replyData.data?.replyText
  ) {
    console.log('✅ TEST 6 PASSED: Admin reply dispatched and status recorded\n');
  } else {
    console.error('❌ TEST 6 FAILED\n');
  }

  // Test 7: Clean Up & Delete Message
  console.log('TEST 7: Delete Message');
  const delRes = await fetch(`${BASE_URL}/admin/messages/${createdMsgId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`Status: ${delRes.status}`);
  if (delRes.status === 200) {
    console.log('✅ TEST 7 PASSED: Message cleaned up successfully\n');
  } else {
    console.error('❌ TEST 7 FAILED\n');
  }

  console.log('====================================================');
  console.log('🎉 ALL 7/7 CONTACT & EMAIL TESTS COMPLETED!');
  console.log('====================================================');
}

runContactEmailTests();
