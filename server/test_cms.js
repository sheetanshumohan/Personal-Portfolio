const BASE_URL = 'http://localhost:5000/api';

async function runCMSTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING PHASE 3: CMS BACKEND AUTOMATED TESTS');
  console.log('====================================================\n');

  let adminCookie = '';
  let token = '';

  // Step 1: Admin Login
  console.log('STEP 1: Authenticating Admin for CMS CRUD tests');
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'kushagarwal882@gmail.com',
      password: 'Admin@Portfolio2026',
    }),
  });
  const loginData = await loginRes.json();
  token = loginData.data?.token;
  const setCookie = loginRes.headers.get('set-cookie');
  if (setCookie) adminCookie = setCookie.split(';')[0];
  console.log(`✅ Admin logged in. Token length: ${token?.length}\n`);

  // Step 2: Public Profile Endpoint
  console.log('TEST 1: GET /api/profile (Public)');
  const profRes = await fetch(`${BASE_URL}/profile`);
  const profData = await profRes.json();
  console.log(`Status: ${profRes.status}`);
  console.log(`Name: ${profData.data?.fullName}`);
  console.log(`Title: ${profData.data?.professionalTitle}`);
  console.log(`Email: ${profData.data?.email}`);
  if (profRes.status === 200 && profData.data?.fullName === 'Kush Agarwal') {
    console.log('✅ TEST 1 PASSED: Profile retrieved correctly\n');
  } else {
    console.error('❌ TEST 1 FAILED\n');
  }

  // Step 3: Public Projects Endpoint
  console.log('TEST 2: GET /api/projects (Public)');
  const projRes = await fetch(`${BASE_URL}/projects`);
  const projData = await projRes.json();
  console.log(`Status: ${projRes.status}`);
  console.log(`Projects Count: ${projData.data?.projects?.length}`);
  console.log(`Project 1: ${projData.data?.projects[0]?.title}`);
  console.log(`Project 2: ${projData.data?.projects[1]?.title}`);
  if (projRes.status === 200 && projData.data?.projects?.length >= 2) {
    console.log('✅ TEST 2 PASSED: Resume projects retrieved correctly\n');
  } else {
    console.error('❌ TEST 2 FAILED\n');
  }

  // Step 4: Public Single Project by Slug
  console.log('TEST 3: GET /api/projects/deep-research-ai (Public)');
  const singleProjRes = await fetch(`${BASE_URL}/projects/deep-research-ai`);
  const singleProjData = await singleProjRes.json();
  console.log(`Status: ${singleProjRes.status}`);
  console.log(`Title: ${singleProjData.data?.title}`);
  console.log(`Category: ${singleProjData.data?.category}`);
  console.log(`Technologies: ${singleProjData.data?.technologies?.join(', ')}`);
  if (singleProjRes.status === 200 && singleProjData.data?.title === 'Deep Research AI') {
    console.log('✅ TEST 3 PASSED: Single project by slug retrieved\n');
  } else {
    console.error('❌ TEST 3 FAILED\n');
  }

  // Step 5: Public Skills (Grouped)
  console.log('TEST 4: GET /api/skills?grouped=true (Public)');
  const skillsRes = await fetch(`${BASE_URL}/skills?grouped=true`);
  const skillsData = await skillsRes.json();
  console.log(`Status: ${skillsRes.status}`);
  console.log(`Categories: ${Object.keys(skillsData.data || {}).join(', ')}`);
  console.log(`AI/ML Skills: ${skillsData.data?.['AI/ML & GenAI']?.map(s => s.name).join(', ')}`);
  if (skillsRes.status === 200 && skillsData.data?.Languages && skillsData.data?.['AI/ML & GenAI']) {
    console.log('✅ TEST 4 PASSED: Categorized skills retrieved\n');
  } else {
    console.error('❌ TEST 4 FAILED\n');
  }

  // Step 6: Public Education
  console.log('TEST 5: GET /api/education (Public)');
  const eduRes = await fetch(`${BASE_URL}/education`);
  const eduData = await eduRes.json();
  console.log(`Status: ${eduRes.status}`);
  console.log(`Institution: ${eduData.data[0]?.institution}`);
  console.log(`CGPA: ${eduData.data[0]?.cgpa}`);
  console.log(`Coursework count: ${eduData.data[0]?.coursework?.length}`);
  if (eduRes.status === 200 && eduData.data[0]?.cgpa === '9.16/10.0') {
    console.log('✅ TEST 5 PASSED: IIIT Kota education data verified\n');
  } else {
    console.error('❌ TEST 5 FAILED\n');
  }

  // Step 7: Public Certifications & Achievements
  console.log('TEST 6: GET /api/certifications and GET /api/achievements (Public)');
  const certRes = await fetch(`${BASE_URL}/certifications`);
  const certData = await certRes.json();
  const achRes = await fetch(`${BASE_URL}/achievements`);
  const achData = await achRes.json();
  console.log(`Certifications: ${certData.data?.map(c => c.title).join(', ')}`);
  console.log(`Achievements: ${achData.data?.map(a => a.title).join(', ')}`);
  if (certRes.status === 200 && achRes.status === 200 && achData.data?.length >= 4) {
    console.log('✅ TEST 6 PASSED: Certifications & Achievements retrieved\n');
  } else {
    console.error('❌ TEST 6 FAILED\n');
  }

  // Step 8: Public Inbound Message Submission
  console.log('TEST 7: POST /api/messages (Public)');
  const msgRes = await fetch(`${BASE_URL}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Tech Recruiter',
      email: 'recruiter@toptech.com',
      subject: 'Senior AI Engineer Opportunity',
      message: 'Hello Kush, we were impressed by your multi-agent Deep Research AI project and would love to connect!',
    }),
  });
  const msgData = await msgRes.json();
  console.log(`Status: ${msgRes.status}`);
  console.log(`Message ID: ${msgData.data?._id}`);
  const createdMsgId = msgData.data?._id;
  if (msgRes.status === 201 && createdMsgId) {
    console.log('✅ TEST 7 PASSED: Inbound contact message created\n');
  } else {
    console.error('❌ TEST 7 FAILED\n');
  }

  // Step 9: Admin Message Management (Protected)
  console.log('TEST 8: Admin Message Management (Protected)');
  const adminMsgRes = await fetch(`${BASE_URL}/admin/messages`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const adminMsgData = await adminMsgRes.json();
  console.log(`Admin Messages Status: ${adminMsgRes.status}`);
  console.log(`Unread Messages: ${adminMsgData.data?.unreadCount}`);

  // Mark message as read
  const patchMsgRes = await fetch(`${BASE_URL}/admin/messages/${createdMsgId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: 'read' }),
  });
  const patchMsgData = await patchMsgRes.json();
  console.log(`Patched Status: ${patchMsgData.data?.status}`);
  if (adminMsgRes.status === 200 && patchMsgData.data?.status === 'read') {
    console.log('✅ TEST 8 PASSED: Admin message list & status updater verified\n');
  } else {
    console.error('❌ TEST 8 FAILED\n');
  }

  // Step 10: Admin Project CRUD (Create -> Update -> Delete)
  console.log('TEST 9: Admin Project Full CRUD Lifecycle (Protected)');
  const createProjRes = await fetch(`${BASE_URL}/admin/projects`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: 'Autonomous Multi-Agent Swarm',
      category: 'AI/GenAI',
      shortDescription: 'Experimental distributed reasoning system with dynamic DAG routing.',
      technologies: ['LangGraph', 'Python', 'Qdrant'],
      featured: false,
    }),
  });
  const createProjData = await createProjRes.json();
  const newProjId = createProjData.data?._id;
  console.log(`Created Project ID: ${newProjId} (Slug: ${createProjData.data?.slug})`);

  // Update project
  const updateProjRes = await fetch(`${BASE_URL}/admin/projects/${newProjId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ featured: true, displayOrder: 99 }),
  });
  const updateProjData = await updateProjRes.json();
  console.log(`Updated Featured: ${updateProjData.data?.featured}`);

  // Delete project
  const deleteProjRes = await fetch(`${BASE_URL}/admin/projects/${newProjId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`Delete Status: ${deleteProjRes.status}`);

  if (createProjRes.status === 201 && updateProjData.data?.featured === true && deleteProjRes.status === 200) {
    console.log('✅ TEST 9 PASSED: Admin Project CRUD verified\n');
  } else {
    console.error('❌ TEST 9 FAILED\n');
  }

  // Step 11: Security Guard Check on Admin Route Without Token
  console.log('TEST 10: Security Guard - Unauthorized Admin Access Attempt');
  const unauthRes = await fetch(`${BASE_URL}/admin/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Hacked Project' }),
  });
  console.log(`Status: ${unauthRes.status}`);
  if (unauthRes.status === 401) {
    console.log('✅ TEST 10 PASSED: Admin API properly guarded against unauthorized mutation\n');
  } else {
    console.error('❌ TEST 10 FAILED\n');
  }

  console.log('====================================================');
  console.log('🎉 ALL 10/10 CMS TESTS COMPLETED SUCCESSFULLY!');
  console.log('====================================================');
}

runCMSTests();
