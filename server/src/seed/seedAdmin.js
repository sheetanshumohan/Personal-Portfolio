import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { initializeAdmin } from '../config/initAdmin.js';

const runSeedAdmin = async () => {
  try {
    console.log('--- Admin Initialization Script ---');
    const conn = await connectDB();
    if (!conn) {
      console.error('Failed to connect to database for admin initialization.');
      process.exit(1);
    }

    const admin = await initializeAdmin();
    console.log('--- Completed Admin Initialization ---');
    console.log(`Admin Email: ${admin.email}`);
    process.exit(0);
  } catch (error) {
    console.error('Error in seedAdmin script:', error);
    process.exit(1);
  }
};

runSeedAdmin();
