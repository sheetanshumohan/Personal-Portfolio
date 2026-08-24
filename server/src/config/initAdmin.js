import { User } from '../models/User.js';
import { config } from './env.js';

export const initializeAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ role: 'admin' });

    if (!existingAdmin) {
      console.log('[Admin Init] No administrator found. Initializing master admin account from environment...');
      const admin = await User.create({
        name: config.admin.name,
        email: config.admin.email.toLowerCase(),
        password: config.admin.password,
        role: 'admin',
        isActive: true,
      });
      console.log(`[Admin Init] Master admin created successfully: ${admin.email}`);
      return admin;
    } else {
      console.log(`[Admin Init] Administrator account verified: ${existingAdmin.email}`);
      return existingAdmin;
    }
  } catch (error) {
    console.error(`[Admin Init Error] Failed to initialize admin: ${error.message}`);
    return null;
  }
};
