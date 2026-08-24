import { CompetitiveProfile } from '../models/CompetitiveProfile.js';
import { 
  syncSingleCompetitiveProfile, 
  syncAllCompetitiveProfiles 
} from '../services/competitiveSyncService.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const CACHE_SYNC_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours
let isSyncInProgress = false;

export const getCodingProfiles = asyncHandler(async (req, res) => {
  const profiles = await CompetitiveProfile.find({ isActive: true });

  // Check if automatic background sync is needed
  const now = Date.now();
  const needsSync = profiles.some(
    (p) => !p.lastSyncedAt || now - new Date(p.lastSyncedAt).getTime() > CACHE_SYNC_INTERVAL_MS
  );

  if (needsSync && !isSyncInProgress) {
    isSyncInProgress = true;
    syncAllCompetitiveProfiles()
      .catch((err) => console.error('[Background Sync Error]', err.message))
      .finally(() => {
        isSyncInProgress = false;
      });
  }

  return ApiResponse.success(res, profiles, 'Competitive coding profiles retrieved');
});

export const getAdminCodingProfiles = asyncHandler(async (req, res) => {
  const profiles = await CompetitiveProfile.find();
  return ApiResponse.success(res, profiles, 'Admin competitive coding profiles retrieved');
});

export const getCodingProfileById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const profile = await CompetitiveProfile.findById(id);
  if (!profile) throw ApiError.notFound('Competitive coding profile not found');
  return ApiResponse.success(res, profile, 'Profile retrieved successfully');
});

export const createCodingProfile = asyncHandler(async (req, res) => {
  const { platform, username, profileUrl } = req.body;
  if (!platform || !username || !profileUrl) {
    throw ApiError.badRequest('Platform, username, and profile URL are required');
  }

  const profile = await CompetitiveProfile.create(req.body);

  // Trigger sync on creation in background
  syncSingleCompetitiveProfile(profile).catch((err) =>
    console.warn(`[Auto-Sync On Create Failed]: ${err.message}`)
  );

  return ApiResponse.created(res, profile, 'Competitive coding profile created successfully');
});

export const updateCodingProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const profile = await CompetitiveProfile.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!profile) throw ApiError.notFound('Competitive coding profile not found');
  return ApiResponse.success(res, profile, 'Competitive coding profile updated successfully');
});

export const deleteCodingProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const profile = await CompetitiveProfile.findByIdAndDelete(id);
  if (!profile) throw ApiError.notFound('Competitive coding profile not found');
  return ApiResponse.success(res, null, 'Competitive coding profile deleted successfully');
});

/**
 * Trigger real-time sync for all competitive profiles
 */
export const syncAllProfilesController = asyncHandler(async (req, res) => {
  if (isSyncInProgress) {
    return ApiResponse.success(
      res,
      { status: 'syncing' },
      'Live sync is already in progress. Please wait a moment.'
    );
  }

  isSyncInProgress = true;
  try {
    const syncResult = await syncAllCompetitiveProfiles();
    return ApiResponse.success(
      res,
      syncResult,
      `Successfully synced ${syncResult.synced} of ${syncResult.total} competitive coding profiles from live platform APIs!`
    );
  } finally {
    isSyncInProgress = false;
  }
});

/**
 * Trigger real-time sync for a specific competitive profile
 */
export const syncSingleProfileController = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const profile = await CompetitiveProfile.findById(id);
  if (!profile) throw ApiError.notFound('Competitive coding profile not found');

  const updatedProfile = await syncSingleCompetitiveProfile(profile);
  return ApiResponse.success(
    res,
    updatedProfile,
    `Live sync completed for ${profile.platform} (@${profile.username})`
  );
});
