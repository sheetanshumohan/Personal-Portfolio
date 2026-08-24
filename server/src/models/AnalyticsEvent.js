import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryEvents = [];

const analyticsEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      enum: [
        'page_view',
        'project_view',
        'resume_download',
        'contact_submit',
        'github_click',
        'demo_click',
      ],
      index: true,
    },
    path: {
      type: String,
      default: '/',
    },
    target: {
      type: String,
      default: '',
    },
    deviceType: {
      type: String,
      enum: ['desktop', 'mobile', 'tablet', 'unknown'],
      default: 'desktop',
    },
    referrer: {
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

// TTL Index: Auto expire events older than 90 days to maintain privacy
analyticsEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

const MongooseAnalyticsModel = mongoose.model('AnalyticsEvent', analyticsEventSchema);

class MemoryAnalyticsDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.eventType = data.eventType;
    this.path = data.path || '/';
    this.target = data.target || '';
    this.deviceType = data.deviceType || 'desktop';
    this.referrer = data.referrer || '';
    this.createdAt = data.createdAt || new Date();
  }

  async save() {
    memoryEvents.push(this);
    // Limit memory events in dev to 5000 max
    if (memoryEvents.length > 5000) memoryEvents.shift();
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const AnalyticsEvent = {
  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseAnalyticsModel.create(data);
    const doc = new MemoryAnalyticsDocument(data);
    await doc.save();
    return doc;
  },

  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseAnalyticsModel.find(query);
    const queryObj = {
      _sort: null,
      _skip: 0,
      _limit: 100,
      sort(s) { queryObj._sort = s; return queryObj; },
      skip(n) { queryObj._skip = n; return queryObj; },
      limit(n) { queryObj._limit = n; return queryObj; },
      then(resolve) {
        let results = [...memoryEvents];
        if (query.eventType) {
          results = results.filter((e) => e.eventType === query.eventType);
        }
        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const paginated = results.slice(queryObj._skip, queryObj._skip + queryObj._limit);
        resolve(paginated);
      },
    };
    return queryObj;
  },

  countDocuments: async (query = {}) => {
    if (!isDbInMemoryMode()) return await MongooseAnalyticsModel.countDocuments(query);
    if (query.eventType) {
      return memoryEvents.filter((e) => e.eventType === query.eventType).length;
    }
    return memoryEvents.length;
  },

  getRawMemoryEvents: () => memoryEvents,
};
