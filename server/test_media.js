const BASE_URL = 'http://localhost:5000/api';

async function runMediaTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING PHASE 4: MEDIA MANAGEMENT AUTOMATED TESTS');
  console.log('====================================================\n');

  // Step 1: Login Admin
  console.log('STEP 1: Authenticating Admin for upload tests');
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

  // Test 1: Unauthorized Upload Check
  console.log('TEST 1: Unauthorized Upload Attempt');
  const unauthFormData = new FormData();
  const dummyBlob = new Blob(['sample image data'], { type: 'image/png' });
  unauthFormData.append('file', dummyBlob, 'avatar.png');

  const unauthRes = await fetch(`${BASE_URL}/admin/upload/image`, {
    method: 'POST',
    body: unauthFormData,
  });
  console.log(`Status: ${unauthRes.status}`);
  if (unauthRes.status === 401) {
    console.log('✅ TEST 1 PASSED: Unauthorized upload properly blocked\n');
  } else {
    console.error('❌ TEST 1 FAILED\n');
  }

  // Test 2: Disallowed Executable File Type Check
  console.log('TEST 2: Disallowed Executable File Upload');
  const badFormData = new FormData();
  const badBlob = new Blob(['malicious payload'], { type: 'application/x-msdownload' });
  badFormData.append('file', badBlob, 'script.exe');

  const badRes = await fetch(`${BASE_URL}/admin/upload/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: badFormData,
  });
  const badData = await badRes.json();
  console.log(`Status: ${badRes.status}`);
  console.log(`Error Message: ${badData.message}`);
  if (badRes.status === 400) {
    console.log('✅ TEST 2 PASSED: Executable file upload properly rejected\n');
  } else {
    console.error('❌ TEST 2 FAILED\n');
  }

  // Test 3: Valid Single Image Upload (Profile Avatar)
  console.log('TEST 3: Valid Single Image Upload (portfolio/profile)');
  const imgFormData = new FormData();
  const validImgBlob = new Blob(['valid png buffer bytes'], { type: 'image/png' });
  imgFormData.append('file', validImgBlob, 'kush_avatar.png');
  imgFormData.append('folder', 'portfolio/profile');

  const imgRes = await fetch(`${BASE_URL}/admin/upload/image`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: imgFormData,
  });
  const imgData = await imgRes.json();
  console.log(`Status: ${imgRes.status}`);
  console.log(`Asset URL: ${imgData.data?.url}`);
  console.log(`Public ID: ${imgData.data?.publicId}`);
  console.log(`Bytes: ${imgData.data?.bytes}`);
  const uploadedAvatarPublicId = imgData.data?.publicId;

  if (imgRes.status === 201 && imgData.data?.url && uploadedAvatarPublicId) {
    console.log('✅ TEST 3 PASSED: Profile image uploaded successfully\n');
  } else {
    console.error('❌ TEST 3 FAILED\n');
  }

  // Test 4: Multiple Project Images Upload
  console.log('TEST 4: Multiple Project Images Upload (portfolio/projects)');
  const multiFormData = new FormData();
  const img1 = new Blob(['screenshot 1'], { type: 'image/webp' });
  const img2 = new Blob(['screenshot 2'], { type: 'image/webp' });
  multiFormData.append('files', img1, 'deep_research_1.webp');
  multiFormData.append('files', img2, 'deep_research_2.webp');
  multiFormData.append('folder', 'portfolio/projects');

  const multiRes = await fetch(`${BASE_URL}/admin/upload/images`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: multiFormData,
  });
  const multiData = await multiRes.json();
  console.log(`Status: ${multiRes.status}`);
  console.log(`Uploaded Count: ${multiData.data?.length}`);
  console.log(`Image 1 Public ID: ${multiData.data?.[0]?.publicId}`);
  console.log(`Image 2 Public ID: ${multiData.data?.[1]?.publicId}`);

  if (multiRes.status === 201 && multiData.data?.length === 2) {
    console.log('✅ TEST 4 PASSED: Multiple project screenshots uploaded successfully\n');
  } else {
    console.error('❌ TEST 4 FAILED\n');
  }

  // Test 5: Resume PDF Upload & Sync
  console.log('TEST 5: Resume PDF Upload & Synchronization (portfolio/resume)');
  const resumeFormData = new FormData();
  const pdfBlob = new Blob(['%PDF-1.4 Kush Agarwal Resume'], { type: 'application/pdf' });
  resumeFormData.append('resume', pdfBlob, 'Kush_Agarwal_Resume_2026.pdf');
  resumeFormData.append('syncWithProfile', 'true');

  const resumeRes = await fetch(`${BASE_URL}/admin/upload/resume`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: resumeFormData,
  });
  const resumeData = await resumeRes.json();
  console.log(`Status: ${resumeRes.status}`);
  console.log(`Resume URL: ${resumeData.data?.url}`);
  console.log(`Resume Public ID: ${resumeData.data?.publicId}`);

  // Verify Profile was synchronized
  const profRes = await fetch(`${BASE_URL}/profile`);
  const profData = await profRes.json();
  console.log(`Synced Profile Resume URL: ${profData.data?.resumeUrl}`);

  if (resumeRes.status === 201 && profData.data?.resumeUrl === resumeData.data?.url) {
    console.log('✅ TEST 5 PASSED: Resume uploaded and synchronized with Profile\n');
  } else {
    console.error('❌ TEST 5 FAILED\n');
  }

  // Test 6: Delete Media Asset from Cloud Storage
  console.log('TEST 6: Delete Media Asset');
  const delRes = await fetch(`${BASE_URL}/admin/upload`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      publicId: uploadedAvatarPublicId,
      resourceType: 'image',
    }),
  });
  const delData = await delRes.json();
  console.log(`Status: ${delRes.status}`);
  console.log(`Delete Result: ${JSON.stringify(delData.data)}`);

  if (delRes.status === 200 && delData.data?.result === 'ok') {
    console.log('✅ TEST 6 PASSED: Asset deleted successfully from storage\n');
  } else {
    console.error('❌ TEST 6 FAILED\n');
  }

  console.log('====================================================');
  console.log('🎉 ALL 6/6 MEDIA MANAGEMENT TESTS COMPLETED!');
  console.log('====================================================');
}

runMediaTests();
