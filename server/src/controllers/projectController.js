import { Project } from '../models/Project.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { deleteAsset } from '../services/cloudinaryService.js';

// Generate clean URL slug
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
};

/**
 * @desc    Get published projects with optional filters & pagination
 * @route   GET /api/projects
 * @access  Public
 */
export const getProjects = asyncHandler(async (req, res) => {
  const { category, featured, page = 1, limit = 20 } = req.query;

  const query = { published: true };
  if (category) query.category = category;
  if (featured !== undefined) query.featured = featured === 'true';

  const skip = (Number(page) - 1) * Number(limit);

  const projects = await Project.find(query)
    .sort({ displayOrder: 1, createdAt: -1 })
    .skip(skip)
    .limit(Number(limit));

  const total = await Project.countDocuments(query);

  return ApiResponse.success(
    res,
    {
      projects,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    },
    'Projects retrieved successfully'
  );
});

/**
 * @desc    Get single project by slug or ID
 * @route   GET /api/projects/:slug
 * @access  Public
 */
export const getProjectBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  let project = await Project.findOne({ slug: slug.toLowerCase(), published: true });
  if (!project && slug.match(/^[0-9a-fA-F]{24}$/)) {
    project = await Project.findById(slug);
  }

  if (!project || !project.published) {
    throw ApiError.notFound(`Project '${slug}' not found`);
  }

  return ApiResponse.success(res, project, 'Project details retrieved');
});

/**
 * @desc    Get all projects (including unpublished) for admin
 * @route   GET /api/admin/projects
 * @access  Admin
 */
export const getAdminProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find().sort({ displayOrder: 1, createdAt: -1 });
  return ApiResponse.success(res, projects, 'Admin project list retrieved');
});

/**
 * @desc    Create new project
 * @route   POST /api/admin/projects
 * @access  Admin
 */
export const createProject = asyncHandler(async (req, res) => {
  const { title, slug, ...rest } = req.body;

  if (!title) {
    throw ApiError.badRequest('Project title is required');
  }

  const projectSlug = slug ? generateSlug(slug) : generateSlug(title);

  // Check unique slug
  const existing = await Project.findOne({ slug: projectSlug });
  if (existing) {
    throw ApiError.conflict(`A project with slug '${projectSlug}' already exists`);
  }

  const project = await Project.create({
    title,
    slug: projectSlug,
    ...rest,
  });

  return ApiResponse.created(res, project, 'Project created successfully');
});

/**
 * @desc    Get single project by ID for admin
 * @route   GET /api/admin/projects/:id
 * @access  Admin
 */
export const getProjectById = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    throw ApiError.notFound('Project not found');
  }
  return ApiResponse.success(res, project, 'Project retrieved');
});

/**
 * @desc    Update existing project
 * @route   PATCH /api/admin/projects/:id
 * @access  Admin
 */
export const updateProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };

  if (updates.title && !updates.slug) {
    updates.slug = generateSlug(updates.title);
  }

  const project = await Project.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });

  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  return ApiResponse.success(res, project, 'Project updated successfully');
});

/**
 * @desc    Reorder or remove individual images from project
 * @route   PATCH /api/admin/projects/:id/images
 * @access  Admin
 */
export const updateProjectImages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { images, removedPublicIds } = req.body;

  const project = await Project.findById(id);
  if (!project) throw ApiError.notFound('Project not found');

  // Clean up any removed images from Cloudinary
  if (Array.isArray(removedPublicIds) && removedPublicIds.length > 0) {
    for (const pid of removedPublicIds) {
      await deleteAsset(pid, 'image');
    }
  }

  if (Array.isArray(images)) {
    project.images = images;
    await project.save();
  }

  return ApiResponse.success(res, project, 'Project images updated successfully');
});

/**
 * @desc    Delete project & clean up associated Cloudinary assets
 * @route   DELETE /api/admin/projects/:id
 * @access  Admin
 */
export const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const project = await Project.findById(id);

  if (!project) {
    throw ApiError.notFound('Project not found');
  }

  // Cloudinary Cleanup: Delete all associated project images
  if (Array.isArray(project.images)) {
    for (const img of project.images) {
      const publicId = typeof img === 'object' ? img.publicId : (typeof img === 'string' && img.includes('portfolio/') ? img : null);
      if (publicId) {
        await deleteAsset(publicId, 'image');
      }
    }
  }

  await Project.findByIdAndDelete(id);

  return ApiResponse.success(res, null, 'Project and associated assets deleted successfully');
});
