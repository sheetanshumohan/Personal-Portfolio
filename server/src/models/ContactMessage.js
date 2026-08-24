import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryMessages = [];

const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Sender name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Message body is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['unread', 'read', 'replied', 'archived'],
      default: 'unread',
    },
    ipAddress: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
    replyText: {
      type: String,
      default: '',
    },
    repliedAt: {
      type: Date,
      default: null,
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

const MongooseContactMessageModel = mongoose.model('ContactMessage', contactMessageSchema);

class MemoryContactMessageDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.name = data.name;
    this.email = (data.email || '').toLowerCase().trim();
    this.subject = data.subject;
    this.message = data.message;
    this.status = data.status || 'unread';
    this.ipAddress = data.ipAddress || '';
    this.userAgent = data.userAgent || '';
    this.replyText = data.replyText || '';
    this.repliedAt = data.repliedAt || null;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryMessages.findIndex((m) => m._id === this._id);
    if (idx >= 0) {
      memoryMessages[idx] = this;
    } else {
      memoryMessages.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const ContactMessage = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseContactMessageModel.find(query);
    const queryObj = {
      _sort: null,
      _skip: 0,
      _limit: 100,
      sort(s) { queryObj._sort = s; return queryObj; },
      skip(n) { queryObj._skip = n; return queryObj; },
      limit(n) { queryObj._limit = n; return queryObj; },
      then(resolve) {
        let results = memoryMessages.filter((m) => {
          if (query.status && m.status !== query.status) return false;
          if (query.$or) {
            const matchesOr = query.$or.some((condition) => {
              for (const [key, val] of Object.entries(condition)) {
                if (val instanceof RegExp) {
                  if (val.test(m[key] || '')) return true;
                } else if (m[key] === val) {
                  return true;
                }
              }
              return false;
            });
            if (!matchesOr) return false;
          }
          return true;
        });
        results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        const paginated = results.slice(queryObj._skip, queryObj._skip + queryObj._limit);
        resolve(paginated);
      },
    };
    return queryObj;
  },

  findOne: async (query = {}) => {
    if (!isDbInMemoryMode()) return await MongooseContactMessageModel.findOne(query);
    return memoryMessages.find((m) => {
      for (const [k, v] of Object.entries(query)) {
        if (typeof v === 'object' && v !== null && '$gte' in v) {
          if (new Date(m[k]).getTime() < new Date(v.$gte).getTime()) return false;
        } else if (m[k] !== v) {
          return false;
        }
      }
      return true;
    }) || null;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseContactMessageModel.findById(id);
    return {
      then(resolve) {
        const found = memoryMessages.find((m) => m._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseContactMessageModel.findByIdAndUpdate(id, update, options);
    const msg = memoryMessages.find((m) => m._id.toString() === id.toString());
    if (!msg) return null;
    Object.assign(msg, update);
    await msg.save();
    return msg;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseContactMessageModel.findByIdAndDelete(id);
    const idx = memoryMessages.findIndex((m) => m._id.toString() === id.toString());
    if (idx >= 0) {
      return memoryMessages.splice(idx, 1)[0];
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseContactMessageModel.create(data);
    const doc = new MemoryContactMessageDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async (query = {}) => {
    if (!isDbInMemoryMode()) return await MongooseContactMessageModel.countDocuments(query);
    return memoryMessages.filter((m) => {
      if (query.status && m.status !== query.status) return false;
      return true;
    }).length;
  },
};
