import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryProfiles = [];

const profileSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      default: 'Kush Agarwal',
    },
    professionalTitle: {
      type: String,
      required: [true, 'Professional title is required'],
      trim: true,
      default: 'Full-Stack Developer & AI/GenAI Engineer',
    },
    shortBio: {
      type: String,
      required: true,
      trim: true,
    },
    fullBio: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String,
      default: '',
    },
    profileImagePublicId: {
      type: String,
      default: '',
    },
    resumeUrl: {
      type: String,
      default: '',
    },
    resumePublicId: {
      type: String,
      default: '',
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      default: 'kushagarwal882@gmail.com',
    },
    phone: {
      type: String,
      default: '8923024334',
    },
    location: {
      type: String,
      default: 'Agra, Uttar Pradesh',
    },
    socialLinks: {
      github: { type: String, default: 'https://github.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
      twitter: { type: String, default: '' },
      leetcode: { type: String, default: '' },
      codechef: { type: String, default: '' },
      codeforces: { type: String, default: '' },
    },
    availability: {
      isAvailable: { type: Boolean, default: true },
      statusText: { type: String, default: 'Available for Software Engineering & AI roles' },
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

const MongooseProfileModel = mongoose.model('Profile', profileSchema);

class MemoryProfileDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.fullName = data.fullName || 'Kush Agarwal';
    this.professionalTitle = data.professionalTitle || 'Full-Stack Developer & AI/GenAI Engineer';
    this.shortBio = data.shortBio || '';
    this.fullBio = data.fullBio || '';
    this.profileImage = data.profileImage || '';
    this.profileImagePublicId = data.profileImagePublicId || '';
    this.resumeUrl = data.resumeUrl || '';
    this.resumePublicId = data.resumePublicId || '';
    this.email = data.email || 'kushagarwal882@gmail.com';
    this.phone = data.phone || '8923024334';
    this.location = data.location || 'Agra, Uttar Pradesh';
    this.socialLinks = data.socialLinks || {
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
    };
    this.availability = data.availability || {
      isAvailable: true,
      statusText: 'Available for Software Engineering & AI roles',
    };
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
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

export const Profile = {
  findOne: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseProfileModel.findOne(query);
    return {
      then(resolve) {
        resolve(memoryProfiles[0] || null);
      },
    };
  },

  findOneAndUpdate: async (query, update, options = {}) => {
    if (!isDbInMemoryMode()) {
      return await MongooseProfileModel.findOneAndUpdate(query, update, options);
    }
    let profile = memoryProfiles[0];
    const dataToApply = update.$set || update;
    if (!profile) {
      profile = new MemoryProfileDocument(dataToApply);
    } else {
      Object.assign(profile, dataToApply);
    }
    await profile.save();
    return profile;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseProfileModel.create(data);
    const doc = new MemoryProfileDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseProfileModel.countDocuments();
    return memoryProfiles.length;
  },
};
