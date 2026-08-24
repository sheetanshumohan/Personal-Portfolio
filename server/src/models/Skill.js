import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memorySkills = [];

export const SKILL_CATEGORIES = [
  'Languages',
  'Frontend',
  'Backend',
  'Databases',
  'AI/ML & GenAI',
  'Core CS',
  'Developer Tools',
  'Deployment',
];

const skillSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Skill name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Skill category is required'],
      enum: SKILL_CATEGORIES,
    },
    icon: {
      type: String,
      default: '',
    },
    proficiency: {
      type: Number,
      min: 1,
      max: 100,
      default: 90,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const MongooseSkillModel = mongoose.model('Skill', skillSchema);

class MemorySkillDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.name = data.name;
    this.category = data.category;
    this.icon = data.icon || '';
    this.proficiency = data.proficiency || 90;
    this.displayOrder = data.displayOrder !== undefined ? data.displayOrder : 0;
    this.featured = data.featured !== undefined ? data.featured : false;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memorySkills.findIndex((s) => s._id === this._id);
    if (idx >= 0) {
      memorySkills[idx] = this;
    } else {
      memorySkills.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const Skill = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseSkillModel.find(query);
    const queryObj = {
      _sort: null,
      sort(s) { queryObj._sort = s; return queryObj; },
      then(resolve) {
        let results = memorySkills.filter((s) => {
          if (query.category && s.category !== query.category) return false;
          if (query.featured !== undefined && s.featured !== query.featured) return false;
          return true;
        });
        results.sort((a, b) => a.displayOrder - b.displayOrder);
        resolve(results);
      },
    };
    return queryObj;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseSkillModel.findById(id);
    return {
      then(resolve) {
        const found = memorySkills.find((s) => s._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseSkillModel.findByIdAndUpdate(id, update, options);
    const skill = memorySkills.find((s) => s._id.toString() === id.toString());
    if (!skill) return null;
    Object.assign(skill, update);
    await skill.save();
    return skill;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseSkillModel.findByIdAndDelete(id);
    const idx = memorySkills.findIndex((s) => s._id.toString() === id.toString());
    if (idx >= 0) {
      return memorySkills.splice(idx, 1)[0];
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseSkillModel.create(data);
    const doc = new MemorySkillDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseSkillModel.countDocuments();
    return memorySkills.length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseSkillModel.deleteMany({});
    memorySkills.length = 0;
    return { deletedCount: memorySkills.length };
  },
};
