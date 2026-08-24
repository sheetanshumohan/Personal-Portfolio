import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryCertifications = [];

const certificationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Certification title is required'],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, 'Issuing organization is required'],
      trim: true,
    },
    issueDate: {
      type: String,
      default: '',
    },
    credentialUrl: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
    description: {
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

const MongooseCertModel = mongoose.model('Certification', certificationSchema);

class MemoryCertDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.title = data.title;
    this.organization = data.organization;
    this.issueDate = data.issueDate || '';
    this.credentialUrl = data.credentialUrl || '';
    this.image = data.image || '';
    this.description = data.description || '';
    this.displayOrder = data.displayOrder !== undefined ? data.displayOrder : 0;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryCertifications.findIndex((c) => c._id === this._id);
    if (idx >= 0) {
      memoryCertifications[idx] = this;
    } else {
      memoryCertifications.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const Certification = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseCertModel.find(query);
    const queryObj = {
      _sort: null,
      sort(s) { queryObj._sort = s; return queryObj; },
      then(resolve) {
        const list = [...memoryCertifications];
        list.sort((a, b) => a.displayOrder - b.displayOrder);
        resolve(list);
      },
    };
    return queryObj;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseCertModel.findById(id);
    return {
      then(resolve) {
        const found = memoryCertifications.find((c) => c._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) return await MongooseCertModel.findByIdAndUpdate(id, update, options);
    const cert = memoryCertifications.find((c) => c._id.toString() === id.toString());
    if (!cert) return null;
    Object.assign(cert, update);
    await cert.save();
    return cert;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseCertModel.findByIdAndDelete(id);
    const idx = memoryCertifications.findIndex((c) => c._id.toString() === id.toString());
    if (idx >= 0) {
      return memoryCertifications.splice(idx, 1)[0];
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseCertModel.create(data);
    const doc = new MemoryCertDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseCertModel.countDocuments();
    return memoryCertifications.length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseCertModel.deleteMany({});
    memoryCertifications.length = 0;
    return { deletedCount: memoryCertifications.length };
  },
};
