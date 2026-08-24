import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryAchievements = [];

const achievementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Achievement title is required'],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, 'Organization is required'],
      trim: true,
    },
    date: {
      type: String,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    credentialUrl: {
      type: String,
      default: '',
    },
    displayOrder: {
      type: Number,
      default: 0,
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

const MongooseAchievementModel = mongoose.model('Achievement', achievementSchema);

class MemoryAchievementDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.title = data.title;
    this.organization = data.organization;
    this.date = data.date || '';
    this.description = data.description || '';
    this.credentialUrl = data.credentialUrl || '';
    this.displayOrder = data.displayOrder !== undefined ? data.displayOrder : 0;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryAchievements.findIndex((a) => a._id === this._id);
    if (idx >= 0) {
      memoryAchievements[idx] = this;
    } else {
      memoryAchievements.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const Achievement = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseAchievementModel.find(query);
    const queryObj = {
      _sort: null,
      sort(s) { queryObj._sort = s; return queryObj; },
      then(resolve) {
        const list = [...memoryAchievements];
        list.sort((a, b) => a.displayOrder - b.displayOrder);
        resolve(list);
      },
    };
    return queryObj;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseAchievementModel.findById(id);
    return {
      then(resolve) {
        const found = memoryAchievements.find((a) => a._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseAchievementModel.findByIdAndUpdate(id, update, options);
    const ach = memoryAchievements.find((a) => a._id.toString() === id.toString());
    if (!ach) return null;
    Object.assign(ach, update);
    await ach.save();
    return ach;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseAchievementModel.findByIdAndDelete(id);
    const idx = memoryAchievements.findIndex((a) => a._id.toString() === id.toString());
    if (idx >= 0) {
      return memoryAchievements.splice(idx, 1)[0];
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseAchievementModel.create(data);
    const doc = new MemoryAchievementDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseAchievementModel.countDocuments();
    return memoryAchievements.length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseAchievementModel.deleteMany({});
    memoryAchievements.length = 0;
    return { deletedCount: memoryAchievements.length };
  },
};
