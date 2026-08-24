import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryProjects = [];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      trim: true,
    },
    detailedDescription: {
      type: String,
      trim: true,
    },
    technologies: {
      type: [String],
      required: [true, 'Technologies are required'],
      default: [],
    },
    category: {
      type: String,
      default: 'AI/GenAI',
      trim: true,
    },
    images: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    githubUrl: {
      type: String,
      default: '',
    },
    liveUrl: {
      type: String,
      default: '',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    published: {
      type: Boolean,
      default: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: String,
      default: '',
    },
    endDate: {
      type: String,
      default: '',
    },
    highlights: {
      type: [String],
      default: [],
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

const MongooseProjectModel = mongoose.model('Project', projectSchema);

class MemoryProjectDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.title = data.title;
    this.slug = data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    this.shortDescription = data.shortDescription || '';
    this.detailedDescription = data.detailedDescription || '';
    this.technologies = data.technologies || [];
    this.category = data.category || 'AI/GenAI';
    this.images = data.images || [];
    this.githubUrl = data.githubUrl || '';
    this.liveUrl = data.liveUrl || '';
    this.featured = data.featured !== undefined ? data.featured : false;
    this.published = data.published !== undefined ? data.published : true;
    this.displayOrder = data.displayOrder !== undefined ? data.displayOrder : 0;
    this.startDate = data.startDate || '';
    this.endDate = data.endDate || '';
    this.highlights = data.highlights || [];
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryProjects.findIndex((p) => p._id === this._id);
    if (idx >= 0) {
      memoryProjects[idx] = this;
    } else {
      memoryProjects.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const Project = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseProjectModel.find(query);
    const queryObj = {
      _sort: null,
      _skip: 0,
      _limit: 100,
      sort(s) { queryObj._sort = s; return queryObj; },
      skip(n) { queryObj._skip = n; return queryObj; },
      limit(n) { queryObj._limit = n; return queryObj; },
      then(resolve) {
        let results = memoryProjects.filter((p) => {
          if (query.published !== undefined && p.published !== query.published) return false;
          if (query.featured !== undefined && p.featured !== query.featured) return false;
          if (query.category && p.category !== query.category) return false;
          return true;
        });

        // Sort by displayOrder ascending by default
        results.sort((a, b) => a.displayOrder - b.displayOrder);
        const paginated = results.slice(queryObj._skip, queryObj._skip + queryObj._limit);
        resolve(paginated);
      },
    };
    return queryObj;
  },

  findOne: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseProjectModel.findOne(query);
    return {
      then(resolve) {
        const found = memoryProjects.find((p) => {
          if (query.slug && p.slug === query.slug.toLowerCase()) return true;
          if (query._id && p._id.toString() === query._id.toString()) return true;
          return false;
        });
        resolve(found || null);
      },
    };
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseProjectModel.findById(id);
    return {
      then(resolve) {
        const found = memoryProjects.find((p) => p._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseProjectModel.findByIdAndUpdate(id, update, options);
    const proj = memoryProjects.find((p) => p._id.toString() === id.toString());
    if (!proj) return null;
    Object.assign(proj, update);
    await proj.save();
    return proj;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseProjectModel.findByIdAndDelete(id);
    const idx = memoryProjects.findIndex((p) => p._id.toString() === id.toString());
    if (idx >= 0) {
      const deleted = memoryProjects.splice(idx, 1)[0];
      return deleted;
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseProjectModel.create(data);
    const doc = new MemoryProjectDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async (query = {}) => {
    if (!isDbInMemoryMode()) return await MongooseProjectModel.countDocuments(query);
    return memoryProjects.filter((p) => {
      if (query.published !== undefined && p.published !== query.published) return false;
      return true;
    }).length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseProjectModel.deleteMany({});
    memoryProjects.length = 0;
    return { deletedCount: memoryProjects.length };
  },
};
