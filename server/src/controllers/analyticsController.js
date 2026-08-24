import { AnalyticsEvent } from '../models/AnalyticsEvent.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isDbInMemoryMode } from '../config/db.js';

const VALID_EVENT_TYPES = [
  'page_view',
  'project_view',
  'resume_download',
  'contact_submit',
  'github_click',
  'demo_click',
];

// Simple user-agent parser for privacy-safe device classification
const detectDeviceType = (userAgent = '') => {
  const ua = userAgent.toLowerCase();
  if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) {
    return 'mobile';
  }
  if (/tablet|ipad|playbook|silk/i.test(ua)) {
    return 'tablet';
  }
  return 'desktop';
};

/**
 * @desc    Record a privacy-conscious analytics event
 * @route   POST /api/analytics/event
 * @access  Public
 */
export const recordEvent = asyncHandler(async (req, res) => {
  const { eventType, path = '/', target = '', referrer = '' } = req.body;

  if (!eventType || !VALID_EVENT_TYPES.includes(eventType)) {
    throw ApiError.badRequest(`Invalid eventType. Allowed: ${VALID_EVENT_TYPES.join(', ')}`);
  }

  const deviceType = detectDeviceType(req.headers['user-agent']);

  // Clean referrer (strip origin to preserve visitor privacy)
  let cleanReferrer = '';
  if (referrer) {
    try {
      const url = new URL(referrer);
      cleanReferrer = url.hostname;
    } catch {
      cleanReferrer = referrer.substring(0, 100);
    }
  }

  // Fire and forget non-blocking write
  await AnalyticsEvent.create({
    eventType,
    path: path.substring(0, 200),
    target: target.substring(0, 200),
    deviceType,
    referrer: cleanReferrer,
  });

  return ApiResponse.created(res, { recorded: true }, 'Event captured');
});

/**
 * @desc    Get aggregated analytics metrics for Admin Dashboard
 * @route   GET /api/admin/analytics/summary
 * @access  Admin
 */
export const getAnalyticsSummary = asyncHandler(async (req, res) => {
  // Fetch all events for the past 30 days
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const events = await AnalyticsEvent.find({ createdAt: { $gte: thirtyDaysAgo } });

  const totalEvents = events.length;
  const pageViews = events.filter((e) => e.eventType === 'page_view');
  const totalViews = pageViews.length;
  const resumeDownloads = events.filter((e) => e.eventType === 'resume_download').length;
  const contactSubmits = events.filter((e) => e.eventType === 'contact_submit').length;
  const githubClicks = events.filter((e) => e.eventType === 'github_click').length;
  const demoClicks = events.filter((e) => e.eventType === 'demo_click').length;

  // 1. Views Over Time (Last 7 Days)
  const viewsByDay = {};
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    viewsByDay[key] = 0;
  }

  pageViews.forEach((e) => {
    const day = new Date(e.createdAt).toISOString().split('T')[0];
    if (viewsByDay[day] !== undefined) {
      viewsByDay[day]++;
    }
  });

  const viewsOverTime = Object.entries(viewsByDay).map(([date, count]) => ({
    date,
    views: count,
    label: new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'numeric', day: 'numeric' }),
  }));

  // 2. Top Projects by Views & Demo Clicks
  const projectInteractions = {};
  events
    .filter((e) => e.eventType === 'project_view' || e.eventType === 'demo_click')
    .forEach((e) => {
      const proj = e.target || e.path.replace('/projects/', '') || 'General';
      if (!projectInteractions[proj]) {
        projectInteractions[proj] = { views: 0, demoClicks: 0 };
      }
      if (e.eventType === 'project_view') projectInteractions[proj].views++;
      if (e.eventType === 'demo_click') projectInteractions[proj].demoClicks++;
    });

  const topProjects = Object.entries(projectInteractions)
    .map(([slug, data]) => ({
      slug,
      views: data.views,
      demoClicks: data.demoClicks,
      total: data.views + data.demoClicks,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 6);

  // 3. Device Breakdown
  const deviceCounts = { desktop: 0, mobile: 0, tablet: 0 };
  events.forEach((e) => {
    if (deviceCounts[e.deviceType] !== undefined) {
      deviceCounts[e.deviceType]++;
    } else {
      deviceCounts.desktop++;
    }
  });

  // 4. Top Referrers
  const referrerCounts = {};
  events.forEach((e) => {
    if (e.referrer) {
      referrerCounts[e.referrer] = (referrerCounts[e.referrer] || 0) + 1;
    }
  });
  const topReferrers = Object.entries(referrerCounts)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 5. Recent Activity (Last 15 events)
  const recentActivity = events.slice(0, 15).map((e) => ({
    id: e._id,
    type: e.eventType,
    path: e.path,
    target: e.target,
    device: e.deviceType,
    time: e.createdAt,
  }));

  const summary = {
    hasData: totalEvents > 0,
    totalEvents,
    totalViews,
    resumeDownloads,
    contactSubmits,
    githubClicks,
    demoClicks,
    conversionRate: totalViews > 0 ? ((contactSubmits / totalViews) * 100).toFixed(1) : 0,
    viewsOverTime,
    topProjects,
    deviceBreakdown: deviceCounts,
    topReferrers,
    recentActivity,
  };

  return ApiResponse.success(res, summary, 'Analytics summary retrieved');
});
