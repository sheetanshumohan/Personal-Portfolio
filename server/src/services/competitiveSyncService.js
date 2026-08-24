import { CompetitiveProfile } from '../models/CompetitiveProfile.js';

const TIMEOUT_MS = 8000;

/**
 * Helper to fetch with a timeout
 */
const fetchWithTimeout = async (url, options = {}) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeoutId);
    return res;
  } catch (err) {
    clearTimeout(timeoutId);
    throw err;
  }
};

/**
 * 1. LeetCode Live Sync
 */
export const fetchLeetCodeStats = async (username) => {
  if (!username) throw new Error('LeetCode username is required');

  // Attempt A: Direct LeetCode GraphQL API
  try {
    const query = `
      query getUserProfile($username: String!) {
        matchedUser(username: $username) {
          username
          submitStats: submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
              submissions
            }
          }
          profile {
            ranking
            reputation
          }
          badges {
            name
            displayName
            icon
          }
        }
        userContestRanking(username: $username) {
          attendedContestsCount
          rating
          globalRanking
          totalParticipants
          topPercentage
          badge {
            name
          }
        }
      }
    `;

    const res = await fetchWithTimeout('https://leetcode.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        Referer: 'https://leetcode.com',
      },
      body: JSON.stringify({
        query,
        variables: { username },
      }),
    });

    if (res.ok) {
      const result = await res.json();
      if (result.data?.matchedUser) {
        const user = result.data.matchedUser;
        const contest = result.data.userContestRanking;

        const subStats = user.submitStats?.acSubmissionNum || [];
        const totalSolved = subStats.find((s) => s.difficulty === 'All')?.count || 0;
        const easySolved = subStats.find((s) => s.difficulty === 'Easy')?.count || 0;
        const mediumSolved = subStats.find((s) => s.difficulty === 'Medium')?.count || 0;
        const hardSolved = subStats.find((s) => s.difficulty === 'Hard')?.count || 0;

        const rating = contest?.rating ? Math.round(contest.rating) : 0;
        const topPercentage = contest?.topPercentage ? `Top ${contest.topPercentage.toFixed(1)}%` : '';
        const badgeName = contest?.badge?.name || user.badges?.[0]?.displayName || (rating >= 1850 ? 'Knight' : rating >= 2150 ? 'Guardian' : '');

        return {
          currentRating: rating,
          maxRating: rating, // LeetCode GraphQL exposes current contest rating
          rankTitle: badgeName ? `${badgeName} (${topPercentage || 'Contestant'})` : topPercentage || 'Active Solver',
          globalRank: contest?.globalRanking ? `#${contest.globalRanking.toLocaleString()}` : (user.profile?.ranking ? `#${user.profile.ranking.toLocaleString()}` : ''),
          problemsSolved: totalSolved,
          easySolved,
          mediumSolved,
          hardSolved,
          contestsAttended: contest?.attendedContestsCount || 0,
          badge: badgeName,
        };
      }
    }
  } catch (err) {
    console.warn(`[CP Sync] Direct LeetCode GraphQL fetch failed: ${err.message}. Trying mirror fallback...`);
  }

  // Attempt B: Fallback to reliable public LeetCode Proxy Mirror
  try {
    const [profileRes, contestRes] = await Promise.allSettled([
      fetchWithTimeout(`https://alfa-leetcode-api.onrender.com/userProfile/${username}`),
      fetchWithTimeout(`https://alfa-leetcode-api.onrender.com/${username}/contest`),
    ]);

    if (profileRes.status === 'fulfilled' && profileRes.value.ok) {
      const pData = await profileRes.value.json();
      let cData = {};
      if (contestRes.status === 'fulfilled' && contestRes.value.ok) {
        try {
          cData = await contestRes.value.json();
        } catch (_) {}
      }

      const rating = cData.contestRating ? Math.round(cData.contestRating) : (pData.contestRating ? Math.round(pData.contestRating) : 0);
      const topPercentage = cData.contestTopPercentage ? `Top ${Number(cData.contestTopPercentage).toFixed(1)}%` : '';
      const badge = cData.badge?.name || (rating >= 1850 ? 'Knight' : rating >= 2150 ? 'Guardian' : '');

      return {
        currentRating: rating,
        maxRating: rating,
        rankTitle: badge ? `${badge} (${topPercentage || 'Contestant'})` : topPercentage || 'Active Solver',
        globalRank: cData.contestGlobalRanking ? `#${Number(cData.contestGlobalRanking).toLocaleString()}` : (pData.ranking ? `#${Number(pData.ranking).toLocaleString()}` : ''),
        problemsSolved: pData.totalSolved || 0,
        easySolved: pData.easySolved || 0,
        mediumSolved: pData.mediumSolved || 0,
        hardSolved: pData.hardSolved || 0,
        contestsAttended: cData.contestAttend || 0,
        badge,
      };
    }
  } catch (mirrorErr) {
    console.warn(`[CP Sync] Mirror LeetCode fetch failed: ${mirrorErr.message}`);
  }

  throw new Error(`Could not fetch live LeetCode stats for @${username}`);
};

/**
 * 2. Codeforces Live Sync (Official REST API)
 */
export const fetchCodeforcesStats = async (username) => {
  if (!username) throw new Error('Codeforces username is required');

  const [infoRes, ratingRes, statusRes] = await Promise.allSettled([
    fetchWithTimeout(`https://codeforces.com/api/user.info?handles=${username}`),
    fetchWithTimeout(`https://codeforces.com/api/user.rating?handle=${username}`),
    fetchWithTimeout(`https://codeforces.com/api/user.status?handle=${username}`),
  ]);

  if (infoRes.status !== 'fulfilled' || !infoRes.value.ok) {
    throw new Error(`Codeforces API request failed for @${username}`);
  }

  const infoData = await infoRes.value.json();
  if (infoData.status !== 'OK' || !infoData.result?.[0]) {
    throw new Error(`Codeforces handle @${username} not found`);
  }

  const user = infoData.result[0];

  let contestsAttended = 0;
  if (ratingRes.status === 'fulfilled' && ratingRes.value.ok) {
    try {
      const rData = await ratingRes.value.json();
      if (rData.status === 'OK' && Array.isArray(rData.result)) {
        contestsAttended = rData.result.length;
      }
    } catch (_) {}
  }

  let solvedCount = 0;
  if (statusRes.status === 'fulfilled' && statusRes.value.ok) {
    try {
      const sData = await statusRes.value.json();
      if (sData.status === 'OK' && Array.isArray(sData.result)) {
        const solvedSet = new Set();
        sData.result.forEach((sub) => {
          if (sub.verdict === 'OK' && sub.problem) {
            solvedSet.add(`${sub.problem.contestId}-${sub.problem.index}`);
          }
        });
        solvedCount = solvedSet.size;
      }
    } catch (_) {}
  }

  const rankFormatted = user.rank
    ? user.rank.charAt(0).toUpperCase() + user.rank.slice(1)
    : 'Unrated';
  const maxRankFormatted = user.maxRank
    ? user.maxRank.charAt(0).toUpperCase() + user.maxRank.slice(1)
    : '';

  return {
    currentRating: user.rating || 0,
    maxRating: user.maxRating || user.rating || 0,
    rankTitle: rankFormatted,
    globalRank: maxRankFormatted ? `Peak: ${maxRankFormatted}` : '',
    problemsSolved: solvedCount,
    contestsAttended,
    badge: rankFormatted,
  };
};

/**
 * 3. CodeChef Live Sync
 */
export const fetchCodeChefStats = async (username) => {
  if (!username) throw new Error('CodeChef username is required');

  // Attempt A: Open API Mirror
  try {
    const res = await fetchWithTimeout(`https://codechef-api.vercel.app/${username}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success !== false && (data.currentRating || data.rating)) {
        const rating = Number(data.currentRating || data.rating) || 0;
        const highestRating = Number(data.highestRating || data.maxRating) || rating;
        const stars = data.stars || (rating >= 2000 ? '5★' : rating >= 1800 ? '4★' : rating >= 1600 ? '3★' : rating >= 1400 ? '2★' : '1★');
        const division = data.division ? `Div ${data.division}` : (rating >= 1600 ? 'Div 2' : 'Div 3');

        return {
          currentRating: rating,
          maxRating: highestRating,
          rankTitle: `${stars} (${division})`,
          globalRank: data.globalRank ? `#${Number(data.globalRank).toLocaleString()}` : '',
          problemsSolved: Number(data.totalProblemsSolved || data.problemsSolved) || 0,
          badge: stars,
        };
      }
    }
  } catch (err) {
    console.warn(`[CP Sync] CodeChef API mirror failed: ${err.message}. Trying direct profile parser...`);
  }

  // Attempt B: Direct CodeChef HTML Profile Scraper
  try {
    const htmlRes = await fetchWithTimeout(`https://www.codechef.com/users/${username}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const ratingMatch = html.match(/<div class="rating-number"[^>]*>\s*(\d+)/i) || html.match(/rating-number[^>]*>\s*(\d+)/i);
      const highestMatch = html.match(/Highest Rating\s*(\d+)/i) || html.match(/\(Highest Rating\s*(\d+)\)/i);
      const starsMatch = html.match(/class="rating-star">([\s\S]*?)<\/div>/);
      const solvedMatch = html.match(/Total Problems Solved:\s*(\d+)/i) || html.match(/Fully Solved \((\d+)\)/i);
      const globalRankMatch = html.match(/Global Rank:[\s\S]*?<strong>(\d+)<\/strong>/i) || html.match(/Global Rank[\s\S]*?>(\d+)</i);

      if (ratingMatch && ratingMatch[1]) {
        const rating = Number(ratingMatch[1]);
        const maxRating = highestMatch && highestMatch[1] ? Number(highestMatch[1]) : rating;
        const starCount = (starsMatch ? (starsMatch[1].match(/&#9733;|\*/g) || []).length : 0) || (rating >= 2000 ? 5 : rating >= 1800 ? 4 : rating >= 1600 ? 3 : 2);
        const stars = `${starCount}★`;
        const division = rating >= 1600 ? 'Div 2' : 'Div 3';

        return {
          currentRating: rating,
          maxRating,
          rankTitle: `${stars} (${division})`,
          globalRank: globalRankMatch && globalRankMatch[1] ? `#${Number(globalRankMatch[1]).toLocaleString()}` : '',
          problemsSolved: solvedMatch && solvedMatch[1] ? Number(solvedMatch[1]) : 0,
          badge: stars,
        };
      }
    }
  } catch (htmlErr) {
    console.warn(`[CP Sync] Direct CodeChef HTML parser failed: ${htmlErr.message}`);
  }

  throw new Error(`Could not fetch live CodeChef stats for @${username}`);
};

/**
 * 4. GeeksforGeeks Live Sync
 */
export const fetchGFGStats = async (username) => {
  if (!username) throw new Error('GeeksforGeeks username is required');

  // Attempt A: Direct GeeksforGeeks Profile Page Parser
  try {
    const htmlRes = await fetchWithTimeout(`https://www.geeksforgeeks.org/profile/${username}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
    });

    if (htmlRes.ok) {
      const html = await htmlRes.text();
      const scoreMatch = html.match(/score\\?":\s*(\d+)/i);
      const solvedMatch = html.match(/total_problems_solved\\?":\s*(\d+)/i);
      const monthlyMatch = html.match(/monthly_score\\?":\s*(\d+)/i);
      const instituteRankMatch = html.match(/institute_rank\\?":\s*\\?"([^\\"]*)/i);

      if (scoreMatch || solvedMatch) {
        const score = scoreMatch ? Number(scoreMatch[1]) : 0;
        const totalSolved = solvedMatch ? Number(solvedMatch[1]) : 0;
        const monthlyScore = monthlyMatch ? Number(monthlyMatch[1]) : 0;
        const instituteRank = instituteRankMatch && instituteRankMatch[1] ? instituteRankMatch[1] : '';

        return {
          currentRating: score || monthlyScore,
          maxRating: score || monthlyScore,
          rankTitle: instituteRank ? `Institute Rank: #${instituteRank}` : 'Active Contributor',
          globalRank: instituteRank ? `#${instituteRank}` : '',
          problemsSolved: totalSolved,
        };
      }
    }
  } catch (err) {
    console.warn(`[CP Sync] Direct GFG profile parse failed: ${err.message}. Trying API mirror...`);
  }

  // Attempt B: Open API Mirror Fallback
  try {
    const res = await fetchWithTimeout(`https://geeks-for-geeks-api.vercel.app/user/${username}`);
    if (res.ok) {
      const data = await res.json();
      if (data.info || data.totalProblemsSolved !== undefined) {
        const info = data.info || {};
        const totalSolved = Number(data.totalProblemsSolved || info.totalProblemsSolved) || 0;
        const codingScore = Number(info.codingScore || data.codingScore) || 0;
        const instituteRank = info.instituteRank || data.instituteRank || '';

        return {
          currentRating: codingScore,
          maxRating: codingScore,
          rankTitle: instituteRank ? `Institute Rank: #${instituteRank}` : 'Active Contributor',
          globalRank: instituteRank ? `#${instituteRank}` : '',
          problemsSolved: totalSolved,
          easySolved: Number(data.easySolved || info.easySolved) || 0,
          mediumSolved: Number(data.mediumSolved || info.mediumSolved) || 0,
          hardSolved: Number(data.hardSolved || info.hardSolved) || 0,
        };
      }
    }
  } catch (err) {
    console.warn(`[CP Sync] GeeksforGeeks API fetch failed: ${err.message}`);
  }

  throw new Error(`Could not fetch live GFG stats for @${username}`);
};

/**
 * Unified Dispatcher: Syncs a single profile document from its platform API
 */
export const syncSingleCompetitiveProfile = async (profileDoc) => {
  if (!profileDoc || !profileDoc.username) {
    throw new Error('Invalid profile document');
  }

  const platform = profileDoc.platform;
  const username = profileDoc.username.trim();
  let freshStats = null;

  try {
    switch (platform) {
      case 'LeetCode':
        freshStats = await fetchLeetCodeStats(username);
        break;
      case 'Codeforces':
        freshStats = await fetchCodeforcesStats(username);
        break;
      case 'CodeChef':
        freshStats = await fetchCodeChefStats(username);
        break;
      case 'GeeksforGeeks':
        freshStats = await fetchGFGStats(username);
        break;
      default:
        console.log(`[CP Sync] Platform ${platform} does not have an automated API sync adapter.`);
        profileDoc.lastSyncedAt = new Date();
        profileDoc.syncStatus = 'manual';
        await profileDoc.save();
        return profileDoc;
    }

    if (freshStats) {
      if (freshStats.currentRating !== undefined && freshStats.currentRating > 0) {
        profileDoc.currentRating = freshStats.currentRating;
      }
      if (freshStats.maxRating !== undefined && freshStats.maxRating > 0) {
        profileDoc.maxRating = Math.max(profileDoc.maxRating || 0, freshStats.maxRating);
      }
      if (freshStats.rankTitle) profileDoc.rankTitle = freshStats.rankTitle;
      if (freshStats.globalRank) profileDoc.globalRank = freshStats.globalRank;
      if (freshStats.problemsSolved !== undefined && freshStats.problemsSolved > 0) {
        profileDoc.problemsSolved = freshStats.problemsSolved;
      }
      if (freshStats.easySolved !== undefined) profileDoc.easySolved = freshStats.easySolved;
      if (freshStats.mediumSolved !== undefined) profileDoc.mediumSolved = freshStats.mediumSolved;
      if (freshStats.hardSolved !== undefined) profileDoc.hardSolved = freshStats.hardSolved;
      if (freshStats.contestsAttended !== undefined && freshStats.contestsAttended > 0) {
        profileDoc.contestsAttended = freshStats.contestsAttended;
      }
      if (freshStats.badge) profileDoc.badge = freshStats.badge;

      profileDoc.lastSyncedAt = new Date();
      profileDoc.syncStatus = 'synced';
      profileDoc.syncError = '';
      await profileDoc.save();
      console.log(`[CP Sync] Successfully synced ${platform} (@${username})`);
    }

    return profileDoc;
  } catch (err) {
    console.error(`[CP Sync Error] Failed syncing ${platform} (@${username}):`, err.message);
    profileDoc.syncStatus = 'failed';
    profileDoc.syncError = err.message;
    profileDoc.lastSyncedAt = new Date();
    await profileDoc.save();
    return profileDoc;
  }
};

/**
 * Syncs all active competitive profiles in parallel
 */
export const syncAllCompetitiveProfiles = async () => {
  const profiles = await CompetitiveProfile.find({ isActive: true });
  console.log(`[CP Sync] Starting live synchronization for ${profiles.length} profiles...`);

  const results = await Promise.allSettled(
    profiles.map((profile) => syncSingleCompetitiveProfile(profile))
  );

  const syncedCount = results.filter((r) => r.status === 'fulfilled' && r.value?.syncStatus === 'synced').length;
  console.log(`[CP Sync] Completed. Synced: ${syncedCount}/${profiles.length}`);

  return {
    total: profiles.length,
    synced: syncedCount,
    profiles: await CompetitiveProfile.find({ isActive: true }).sort({ displayOrder: 1, currentRating: -1 }),
  };
};
