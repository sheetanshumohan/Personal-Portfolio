import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryProfiles = [];

const competitiveProfileSchema = new mongoose.Schema(
  {
    platform: {
      type: String,
      required: [true, 'Platform name is required'],
      trim: true,
      enum: ['LeetCode', 'CodeChef', 'Codeforces', 'GeeksforGeeks', 'HackerRank', 'AtCoder', 'Other'],
    },
    username: {
      type: String,
      required: [true, 'Username / Handle is required'],
      trim: true,
    },
    profileUrl: {
      type: String,
      required: [true, 'Profile URL is required'],
      trim: true,
    },
    currentRating: {
      type: Number,
      default: 0,
    },
    maxRating: {
      type: Number,
      default: 0,
    },
    rankTitle: {
      type: String,
      default: '',
      trim: true,
    },
    globalRank: {
      type: String,
      default: '',
      trim: true,
    },
    problemsSolved: {
      type: Number,
      default: 0,
    },
    easySolved: {
      type: Number,
      default: 0,
    },
    mediumSolved: {
      type: Number,
      default: 0,
    },
    hardSolved: {
      type: Number,
      default: 0,
    },
    contestsAttended: {
      type: Number,
      default: 0,
    },
    badge: {
      type: String,
      default: '',
      trim: true,
    },
    platformColor: {
      type: String,
      default: '#3b82f6',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
    syncStatus: {
      type: String,
      enum: ['synced', 'pending', 'failed', 'manual'],
      default: 'pending',
    },
    autoSync: {
      type: Boolean,
      default: true,
    },
    syncError: {
      type: String,
      default: '',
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

const MongooseCompetitiveModel = mongoose.model('CompetitiveProfile', competitiveProfileSchema);

class MemoryCompetitiveDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.platform = data.platform;
    this.username = data.username;
    this.profileUrl = data.profileUrl;
    this.currentRating = data.currentRating !== undefined ? Number(data.currentRating) : 0;
    this.maxRating = data.maxRating !== undefined ? Number(data.maxRating) : 0;
    this.rankTitle = data.rankTitle || '';
    this.globalRank = data.globalRank || '';
    this.problemsSolved = data.problemsSolved !== undefined ? Number(data.problemsSolved) : 0;
    this.easySolved = data.easySolved !== undefined ? Number(data.easySolved) : 0;
    this.mediumSolved = data.mediumSolved !== undefined ? Number(data.mediumSolved) : 0;
    this.hardSolved = data.hardSolved !== undefined ? Number(data.hardSolved) : 0;
    this.contestsAttended = data.contestsAttended !== undefined ? Number(data.contestsAttended) : 0;
    this.badge = data.badge || '';
    this.platformColor = data.platformColor || '#3b82f6';
    this.displayOrder = data.displayOrder !== undefined ? Number(data.displayOrder) : 0;
    this.isActive = data.isActive !== undefined ? Boolean(data.isActive) : true;
    this.lastSyncedAt = data.lastSyncedAt ? new Date(data.lastSyncedAt) : null;
    this.syncStatus = data.syncStatus || 'pending';
    this.autoSync = data.autoSync !== undefined ? Boolean(data.autoSync) : true;
    this.syncError = data.syncError || '';
    this.createdAt = data.createdAt ? new Date(data.createdAt) : new Date();
    this.updatedAt = new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryProfiles.findIndex((p) => p._id === this._id);
    if (idx >= 0) {
      memoryProfiles[idx] = this;
    } else {
      memoryProfiles.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const CompetitiveProfile = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseCompetitiveModel.find(query);
    const queryObj = {
      _sort: null,
      sort(s) { queryObj._sort = s; return queryObj; },
      then(resolve) {
        let list = [...memoryProfiles];
        if (query.isActive !== undefined) {
          list = list.filter((p) => p.isActive === query.isActive);
        }
        list.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        resolve(list);
      },
    };
    return queryObj;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseCompetitiveModel.findById(id);
    return {
      then(resolve) {
        const found = memoryProfiles.find((p) => p._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseCompetitiveModel.findByIdAndUpdate(id, update, options);
    const prof = memoryProfiles.find((p) => p._id.toString() === id.toString());
    if (!prof) return null;
    Object.assign(prof, update);
    await prof.save();
    return prof;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseCompetitiveModel.findByIdAndDelete(id);
    const idx = memoryProfiles.findIndex((p) => p._id.toString() === id.toString());
    if (idx >= 0) {
      return memoryProfiles.splice(idx, 1)[0];
    }
    return null;
  },

  findOne: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseCompetitiveModel.findOne(query);
    return {
      then(resolve) {
        const found = memoryProfiles.find((p) => {
          if (query.platform && p.platform !== query.platform) return false;
          if (query._id && p._id.toString() !== query._id.toString()) return false;
          return true;
        });
        resolve(found || null);
      },
    };
  },

  findOneAndUpdate: async (query, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseCompetitiveModel.findOneAndUpdate(query, update, options);
    let prof = memoryProfiles.find((p) => {
      if (query.platform && p.platform !== query.platform) return false;
      if (query._id && p._id.toString() !== query._id.toString()) return false;
      return true;
    });

    const updateFields = update.$set || update;
    if (!prof) {
      if (options.upsert) {
        prof = new MemoryCompetitiveDocument({ ...query, ...updateFields });
        await prof.save();
        return prof;
      }
      return null;
    }

    Object.assign(prof, updateFields);
    await prof.save();
    return prof;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseCompetitiveModel.create(data);
    const doc = new MemoryCompetitiveDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseCompetitiveModel.countDocuments();
    return memoryProfiles.length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseCompetitiveModel.deleteMany({});
    memoryProfiles.length = 0;
    return { deletedCount: memoryProfiles.length };
  },
};
