import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

import { CompetitiveProfile } from '../src/models/CompetitiveProfile.js';
import { syncAllCompetitiveProfiles } from '../src/services/competitiveSyncService.js';

const syncDatabase = async () => {
  console.log('Connecting to database...');
  try {
    if (process.env.MONGO_URI) {
      await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 8000,
      });
      console.log('MongoDB connected successfully!');
    }

    // Update / Upsert profiles with real handles
    const targetProfiles = [
      {
        platform: 'LeetCode',
        username: 'india93',
        profileUrl: 'https://leetcode.com/u/india93',
        platformColor: '#f59e0b',
        displayOrder: 1,
        isActive: true,
      },
      {
        platform: 'CodeChef',
        username: 'kushagarwal01',
        profileUrl: 'https://www.codechef.com/users/kushagarwal01',
        platformColor: '#8b5cf6',
        displayOrder: 2,
        isActive: true,
      },
      {
        platform: 'Codeforces',
        username: 'india93',
        profileUrl: 'https://codeforces.com/profile/india93',
        platformColor: '#06b6d4',
        displayOrder: 3,
        isActive: true,
      },
      {
        platform: 'GeeksforGeeks',
        username: 'kushagar6k52',
        profileUrl: 'https://www.geeksforgeeks.org/profile/kushagar6k52',
        platformColor: '#10b981',
        displayOrder: 4,
        isActive: true,
      },
    ];

    for (const p of targetProfiles) {
      await CompetitiveProfile.findOneAndUpdate(
        { platform: p.platform },
        {
          $set: {
            username: p.username,
            profileUrl: p.profileUrl,
            platformColor: p.platformColor,
            displayOrder: p.displayOrder,
            isActive: p.isActive,
          },
        },
        { upsert: true, new: true }
      );
      console.log(`Saved profile config for ${p.platform} (@${p.username})`);
    }

    console.log('\nTriggering live API sync for all 4 platforms...');
    const syncRes = await syncAllCompetitiveProfiles();
    console.log(`\nSync Completed: ${syncRes.synced}/${syncRes.total} platforms synced.`);

    const liveProfiles = await CompetitiveProfile.find().sort({ displayOrder: 1 });
    console.log('\n--- Live Saved Database Statistics ---');
    liveProfiles.forEach((lp) => {
      console.log(`[${lp.platform}] @${lp.username} -> Rating: ${lp.currentRating}, Max: ${lp.maxRating}, Title: "${lp.rankTitle}", Solved: ${lp.problemsSolved}, Contests: ${lp.contestsAttended}, Badge: "${lp.badge}", Status: ${lp.syncStatus}`);
    });

    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
    console.log('\nDatabase sync finished cleanly.');
  } catch (err) {
    console.error('Database sync error:', err);
  }
};

syncDatabase();
