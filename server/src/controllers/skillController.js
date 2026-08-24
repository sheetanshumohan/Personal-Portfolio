import { Skill, SKILL_CATEGORIES } from '../models/Skill.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getSkills = asyncHandler(async (req, res) => {
  const { category, grouped } = req.query;
  const query = {};
  if (category) query.category = category;

  const skills = await Skill.find(query).sort({ displayOrder: 1 });

  if (grouped === 'true') {
    const groupedSkills = SKILL_CATEGORIES.reduce((acc, cat) => {
      acc[cat] = skills.filter((s) => s.category === cat);
      return acc;
    }, {});
    return ApiResponse.success(res, groupedSkills, 'Skills retrieved by category');
  }

  return ApiResponse.success(res, skills, 'Skills retrieved successfully');
});

export const getAdminSkills = asyncHandler(async (req, res) => {
  const skills = await Skill.find().sort({ category: 1, displayOrder: 1 });
  return ApiResponse.success(res, skills, 'Admin skill list retrieved');
});

export const createSkill = asyncHandler(async (req, res) => {
  const { name, category, ...rest } = req.body;
  if (!name || !category) {
    throw ApiError.badRequest('Skill name and category are required');
  }
  const skill = await Skill.create({ name, category, ...rest });
  return ApiResponse.created(res, skill, 'Skill created successfully');
});

export const updateSkill = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const skill = await Skill.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
  if (!skill) throw ApiError.notFound('Skill not found');
  return ApiResponse.success(res, skill, 'Skill updated successfully');
});

export const deleteSkill = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const skill = await Skill.findByIdAndDelete(id);
  if (!skill) throw ApiError.notFound('Skill not found');
  return ApiResponse.success(res, null, 'Skill deleted successfully');
});
