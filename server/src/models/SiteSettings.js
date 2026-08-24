import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memorySettings = [];

const siteSettingsSchema = new mongoose.Schema(
  {
    siteTitle: {
      type: String,
      default: 'Kush Agarwal | Full-Stack & AI Engineer',
    },
    metaTitle: {
      type: String,
      default: 'Kush Agarwal | Full-Stack Developer & Applied AI Engineer',
    },
    metaDescription: {
      type: String,
      default: 'Portfolio of Kush Agarwal - B.Tech CSE student at IIIT Kota, specializing in MERN full-stack development, LangChain, LangGraph, Multi-Agent Systems, and RAG pipelines.',
    },
    favicon: {
      type: String,
      default: '/favicon.svg',
    },
    defaultSocialImage: {
      type: String,
      default: '',
    },
    contactEmail: {
      type: String,
      default: 'kushagarwal882@gmail.com',
    },
    maintenanceMode: {
      type: Boolean,
      default: false,
    },
    resumeUrl: {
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

const MongooseSiteSettingsModel = mongoose.model('SiteSettings', siteSettingsSchema);

class MemorySiteSettingsDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.siteTitle = data.siteTitle || 'Kush Agarwal | Full-Stack & AI Engineer';
    this.metaTitle = data.metaTitle || 'Kush Agarwal | Full-Stack Developer & Applied AI Engineer';
    this.metaDescription = data.metaDescription || 'Portfolio of Kush Agarwal - B.Tech CSE student at IIIT Kota, specializing in MERN full-stack development, LangChain, LangGraph, Multi-Agent Systems, and RAG pipelines.';
    this.favicon = data.favicon || '/favicon.svg';
    this.defaultSocialImage = data.defaultSocialImage || '';
    this.contactEmail = data.contactEmail || 'kushagarwal882@gmail.com';
    this.maintenanceMode = data.maintenanceMode !== undefined ? data.maintenanceMode : false;
    this.resumeUrl = data.resumeUrl || '';
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memorySettings.findIndex((s) => s._id === this._id);
    if (idx >= 0) {
      memorySettings[idx] = this;
    } else {
      memorySettings.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const SiteSettings = {
  findOne: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseSiteSettingsModel.findOne(query);
    return {
      then(resolve) {
        resolve(memorySettings[0] || null);
      },
    };
  },

  findOneAndUpdate: async (query, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseSiteSettingsModel.findOneAndUpdate(query, update, options);
    let settings = memorySettings[0];
    if (!settings) {
      settings = new MemorySiteSettingsDocument(update);
    } else {
      Object.assign(settings, update);
    }
    await settings.save();
    return settings;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseSiteSettingsModel.create(data);
    const doc = new MemorySiteSettingsDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseSiteSettingsModel.countDocuments();
    return memorySettings.length;
  },
};
