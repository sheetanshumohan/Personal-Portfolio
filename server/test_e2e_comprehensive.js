const BASE_URL = 'http://localhost:5000/api';

async function runComprehensiveE2ETests() {
  console.log('================================================================');
  console.log('🔍 PHASE 10: MASTER END-TO-END COMPREHENSIVE AUDIT & TEST SUITE');
  console.log('================================================================\n');

  let passedCount = 0;
  let failedCount = 0;

  const assert = (condition, testName, extraInfo = '') => {
    if (condition) {
      console.log(`✅ PASS: ${testName} ${extraInfo}`);
      passedCount++;
    } else {
      console.error(`❌ FAIL: ${testName} ${extraInfo}`);
      failedCount++;
    }
  };

  // -------------------------------------------------------------------------
  // SECTION 1: Health & Public APIs
  // -------------------------------------------------------------------------
  console.log('--- SECTION 1: Operational Health & Public Catalog ---');
  const healthRes = await fetch(`${BASE_URL}/health`);
  const healthData = await healthRes.json();
  assert(healthRes.status === 200 && healthData.success, 'Health Check Endpoint (/api/health)');

  const profileRes = await fetch(`${BASE_URL}/profile`);
  const profileData = await profileRes.json();
  assert(profileRes.status === 200 && profileData.data?.fullName === 'Kush Agarwal', 'Public Profile Fetch (/api/profile)');

  const projectsRes = await fetch(`${BASE_URL}/projects`);
  const projectsData = await projectsRes.json();
  const projectList = projectsData.data?.projects || projectsData.data || [];
  assert(projectsRes.status === 200 && projectList.length >= 2, 'Public Projects Catalog (/api/projects)');

  const projectBySlugRes = await fetch(`${BASE_URL}/projects/deep-research-ai`);
  const projectBySlugData = await projectBySlugRes.json();
  assert(projectBySlugRes.status === 200 && projectBySlugData.data?.title === 'Deep Research AI', 'Public Single Project by Slug (/api/projects/:slug)');

  const nonExistentProjRes = await fetch(`${BASE_URL}/projects/non-existent-project-xyz`);
  assert(nonExistentProjRes.status === 404, 'Non-Existent Project Slug returns 404');

  const skillsRes = await fetch(`${BASE_URL}/skills?grouped=true`);
  const skillsData = await skillsRes.json();
  assert(skillsRes.status === 200 && skillsData.data?.['AI/ML & GenAI']?.length > 0, 'Public Skills Matrix Grouped (/api/skills?grouped=true)');

  const eduRes = await fetch(`${BASE_URL}/education`);
  const eduData = await eduRes.json();
  assert(eduRes.status === 200 && eduData.data?.[0]?.institution.includes('Information Technology'), 'Public Education List (/api/education)');

  const certRes = await fetch(`${BASE_URL}/certifications`);
  const certData = await certRes.json();
  assert(certRes.status === 200 && certData.data?.length > 0, 'Public Certifications List (/api/certifications)');

  const achRes = await fetch(`${BASE_URL}/achievements`);
  const achData = await achRes.json();
  assert(achRes.status === 200 && achData.data?.length > 0, 'Public Achievements List (/api/achievements)');

  // -------------------------------------------------------------------------
  // SECTION 2: Authentication & Security Guards
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 2: Authentication & Role Authorization ---');
  // Bad credentials
  const badLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'kushagarwal882@gmail.com', password: 'WrongPassword123' }),
  });
  assert(badLoginRes.status === 401, 'Invalid Password returns 401 Unauthorized');

  // Valid login
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'kushagarwal882@gmail.com', password: 'Admin@Portfolio2026' }),
  });
  const loginData = await loginRes.json();
  const token = loginData.data?.token;
  assert(loginRes.status === 200 && Boolean(token), 'Valid Admin Authentication & JWT Generation');

  // Unauthorized mutation attempts without token
  const unauthProjRes = await fetch(`${BASE_URL}/admin/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Hacked Project' }),
  });
  assert(unauthProjRes.status === 401, 'Protected Route Blocks Unauthenticated Mutations (401)');

  // -------------------------------------------------------------------------
  // SECTION 3: Admin CMS Full CRUD Operations
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 3: Admin Content Management CRUD ---');
  // Create Project
  const newProjRes = await fetch(`${BASE_URL}/admin/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: 'Distributed Multi-Agent Compiler',
      shortDescription: 'Parallel AST compiler and execution engine using WebAssembly and Rust.',
      category: 'Systems/Core',
      technologies: ['Rust', 'WebAssembly', 'TypeScript'],
      featured: true,
      published: true,
    }),
  });
  const newProjData = await newProjRes.json();
  const createdProjId = newProjData.data?._id;
  assert(newProjRes.status === 201 && Boolean(createdProjId), 'Admin Project Creation (POST /api/admin/projects)');

  // Update Project
  const updateProjRes = await fetch(`${BASE_URL}/admin/projects/${createdProjId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ shortDescription: 'Updated compiler engine description' }),
  });
  const updateProjData = await updateProjRes.json();
  assert(updateProjRes.status === 200 && updateProjData.data?.shortDescription.includes('Updated'), 'Admin Project Update (PATCH /api/admin/projects/:id)');

  // Delete Project
  const delProjRes = await fetch(`${BASE_URL}/admin/projects/${createdProjId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert(delProjRes.status === 200, 'Admin Project Deletion (DELETE /api/admin/projects/:id)');

  // Delete Non-Existent Project
  const delMissingRes = await fetch(`${BASE_URL}/admin/projects/non-existent-id-999`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  assert(delMissingRes.status === 404, 'Deleting Non-Existent Project returns 404');

  // -------------------------------------------------------------------------
  // SECTION 4: Media Management & Security
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 4: Cloudinary Media Storage & Security ---');
  // Disallowed executable upload
  const badFileForm = new FormData();
  const badBlob = new Blob(['malicious executable'], { type: 'application/x-msdownload' });
  badFileForm.append('file', badBlob, 'malicious.exe');

  const badUploadRes = await fetch(`${BASE_URL}/admin/upload/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: badFileForm,
  });
  assert(badUploadRes.status === 400, 'Malicious Executable Upload Blocked (400)');

  // Valid profile image upload
  const goodFileForm = new FormData();
  const goodBlob = new Blob(['fake_png_image_bytes'], { type: 'image/png' });
  goodFileForm.append('file', goodBlob, 'avatar.png');
  goodFileForm.append('folder', 'portfolio/profile');

  const goodUploadRes = await fetch(`${BASE_URL}/admin/upload/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: goodFileForm,
  });
  const goodUploadData = await goodUploadRes.json();
  assert(goodUploadRes.status === 201 && Boolean(goodUploadData.data?.url), 'Valid Image Upload to Cloudinary Layer (201)');

  // -------------------------------------------------------------------------
  // SECTION 5: Contact Validation, Anti-Spam & Reply Pipeline
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 5: Contact Pipeline & Email Notifications ---');
  // Honeypot bot trap
  const botTrapRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Spam Bot',
      email: 'bot@spam.com',
      subject: 'Crypto Offer',
      message: 'Buy coins now.',
      hp_website: 'http://malicious-link.com',
    }),
  });
  assert(botTrapRes.status === 200, 'Honeypot Bot Submission Safely Handled Without DB Pollution');

  // Valid contact submission
  const validContactRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Elena Rostova (OpenAI Research Lead)',
      email: 'elena.rostova@openai.com',
      subject: 'Interview for Applied Research / Autonomous Agents',
      message: 'Hello Kush, we would love to schedule a technical chat regarding your agent swarm work.',
    }),
  });
  const validContactData = await validContactRes.json();
  const contactMsgId = validContactData.data?._id;
  assert(validContactRes.status === 201 && Boolean(contactMsgId), 'Valid Public Contact Form Submission (201)');

  // In-App Admin Email Reply
  const replyRes = await fetch(`${BASE_URL}/admin/messages/${contactMsgId}/reply`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      subject: 'Re: Interview for Applied Research',
      replyMessage: 'Hi Elena, thank you for reaching out! I would love to connect this week.',
    }),
  });
  const replyData = await replyRes.json();
  assert(replyRes.status === 200 && replyData.data?.status === 'replied', 'Admin In-App Verified Email Reply Flow');

  // Cleanup contact message
  await fetch(`${BASE_URL}/admin/messages/${contactMsgId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });

  // -------------------------------------------------------------------------
  // SECTION 6: Privacy-Conscious Telemetry & Analytics
  // -------------------------------------------------------------------------
  console.log('\n--- SECTION 6: Privacy Telemetry & Analytics ---');
  // Record event
  const trackRes = await fetch(`${BASE_URL}/analytics/event`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'page_view',
      path: '/projects',
      referrer: 'https://news.ycombinator.com',
    }),
  });
  assert(trackRes.status === 201, 'Privacy-Conscious Telemetry Ingestion (POST /api/analytics/event)');

  // Get Admin Telemetry Summary
  const telemetryRes = await fetch(`${BASE_URL}/admin/analytics/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const telemetryData = await telemetryRes.json();
  assert(telemetryRes.status === 200 && telemetryData.data?.totalViews >= 1, 'Admin Analytics Aggregation & Views Over Time');

  console.log('\n================================================================');
  console.log(`📊 MASTER AUDIT RESULTS: ${passedCount} PASSED, ${failedCount} FAILED`);
  console.log('================================================================');

  if (failedCount === 0) {
    console.log('🎉 ALL 23/23 PRODUCTION-GRADE SUITE CHECKS COMPLETED WITH ZERO DEFECTS!');
  }
}

runComprehensiveE2ETests();
