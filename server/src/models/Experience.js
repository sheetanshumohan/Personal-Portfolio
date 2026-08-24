import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryExperience = [];

const experienceSchema = new mongoose.Schema(
  {
    organization: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
    },
    employmentType: {
      type: String,
      default: 'Full-time',
    },
    startDate: {
      type: String,
      default: '',
    },
    endDate: {
      type: String,
      default: '',
    },
    description: {
      type: [String],
      default: [],
    },
    technologies: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    published: {
      type: Boolean,
      default: true,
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

const MongooseExperienceModel = mongoose.model('Experience', experienceSchema);

class MemoryExperienceDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.organization = data.organization;
    this.role = data.role;
    this.employmentType = data.employmentType || 'Full-time';
    this.startDate = data.startDate || '';
    this.endDate = data.endDate || '';
    this.description = data.description || [];
    this.technologies = data.technologies || [];
    this.location = data.location || '';
    this.displayOrder = data.displayOrder !== undefined ? data.displayOrder : 0;
    this.published = data.published !== undefined ? data.published : true;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryExperience.findIndex((e) => e._id === this._id);
    if (idx >= 0) {
      memoryExperience[idx] = this;
    } else {
      memoryExperience.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const Experience = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseExperienceModel.find(query);
    const queryObj = {
      _sort: null,
      sort(s) { queryObj._sort = s; return queryObj; },
      then(resolve) {
        let results = memoryExperience.filter((e) => {
          if (query.published !== undefined && e.published !== query.published) return false;
          return true;
        });
        results.sort((a, b) => a.displayOrder - b.displayOrder);
        resolve(results);
      },
    };
    return queryObj;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseExperienceModel.findById(id);
    return {
      then(resolve) {
        const found = memoryExperience.find((e) => e._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseExperienceModel.findByIdAndUpdate(id, update, options);
    const exp = memoryExperience.find((e) => e._id.toString() === id.toString());
    if (!exp) return null;
    Object.assign(exp, update);
    await exp.save();
    return exp;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseExperienceModel.findByIdAndDelete(id);
    const idx = memoryExperience.findIndex((e) => e._id.toString() === id.toString());
    if (idx >= 0) {
      return memoryExperience.splice(idx, 1)[0];
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseExperienceModel.create(data);
    const doc = new MemoryExperienceDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async (query = {}) => {
    if (!isDbInMemoryMode()) return await MongooseExperienceModel.countDocuments(query);
    return memoryExperience.filter((e) => {
      if (query.published !== undefined && e.published !== query.published) return false;
      return true;
    }).length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseExperienceModel.deleteMany({});
    memoryExperience.length = 0;
    return { deletedCount: memoryExperience.length };
  },
};
