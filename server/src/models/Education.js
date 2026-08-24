import mongoose from 'mongoose';
import { isDbInMemoryMode } from '../config/db.js';

const memoryEducation = [];

const educationSchema = new mongoose.Schema(
  {
    institution: {
      type: String,
      required: [true, 'Institution name is required'],
      trim: true,
      default: 'Indian Institute of Information Technology, Kota',
    },
    degree: {
      type: String,
      required: [true, 'Degree is required'],
      trim: true,
      default: 'Bachelor of Technology',
    },
    field: {
      type: String,
      trim: true,
      default: 'Computer Science and Engineering',
    },
    fieldOfStudy: {
      type: String,
      trim: true,
      default: 'Computer Science and Engineering',
    },
    startDate: {
      type: String,
      default: '2023',
    },
    startYear: {
      type: String,
      default: '2023',
    },
    endDate: {
      type: String,
      default: '2027',
    },
    endYear: {
      type: String,
      default: '2027',
    },
    cgpa: {
      type: String,
      default: '9.16/10.0',
    },
    grade: {
      type: String,
      default: '9.16/10.0',
    },
    location: {
      type: String,
      default: 'Kota, Rajasthan',
    },
    coursework: {
      type: [String],
      default: [],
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
        ret.fieldOfStudy = ret.fieldOfStudy || ret.field || 'Computer Science and Engineering';
        ret.field = ret.field || ret.fieldOfStudy || 'Computer Science and Engineering';
        ret.startYear = ret.startYear || ret.startDate || '2023';
        ret.startDate = ret.startDate || ret.startYear || '2023';
        ret.endYear = ret.endYear || ret.endDate || '2027';
        ret.endDate = ret.endDate || ret.endYear || '2027';
        ret.grade = ret.grade || ret.cgpa || '9.16/10.0';
        ret.cgpa = ret.cgpa || ret.grade || '9.16/10.0';
        ret.location = ret.location || 'Kota, Rajasthan';
        return ret;
      },
    },
  }
);

// Pre-save normalization
educationSchema.pre('save', function (next) {
  this.fieldOfStudy = this.fieldOfStudy || this.field || 'Computer Science and Engineering';
  this.field = this.field || this.fieldOfStudy || 'Computer Science and Engineering';
  this.startYear = this.startYear || this.startDate || '2023';
  this.startDate = this.startDate || this.startYear || '2023';
  this.endYear = this.endYear || this.endDate || '2027';
  this.endDate = this.endDate || this.endYear || '2027';
  this.grade = this.grade || this.cgpa || '9.16/10.0';
  this.cgpa = this.cgpa || this.grade || '9.16/10.0';
  this.location = this.location || 'Kota, Rajasthan';
  next();
});

const MongooseEducationModel = mongoose.model('Education', educationSchema);

class MemoryEducationDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.institution = data.institution || 'Indian Institute of Information Technology, Kota';
    this.degree = data.degree || 'Bachelor of Technology';
    this.field = data.field || data.fieldOfStudy || 'Computer Science and Engineering';
    this.fieldOfStudy = data.fieldOfStudy || data.field || 'Computer Science and Engineering';
    this.startDate = data.startDate || data.startYear || '2023';
    this.startYear = data.startYear || data.startDate || '2023';
    this.endDate = data.endDate || data.endYear || '2027';
    this.endYear = data.endYear || data.endDate || '2027';
    this.cgpa = data.cgpa || data.grade || '9.16/10.0';
    this.grade = data.grade || data.cgpa || '9.16/10.0';
    this.location = data.location || 'Kota, Rajasthan';
    this.coursework = data.coursework || [];
    this.description = data.description || '';
    this.displayOrder = data.displayOrder !== undefined ? data.displayOrder : 0;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryEducation.findIndex((e) => e._id === this._id);
    if (idx >= 0) {
      memoryEducation[idx] = this;
    } else {
      memoryEducation.push(this);
    }
    return this;
  }

  toJSON() {
    return { ...this };
  }
}

export const Education = {
  find: (query = {}) => {
    if (!isDbInMemoryMode()) return MongooseEducationModel.find(query);
    const queryObj = {
      _sort: null,
      sort(s) { queryObj._sort = s; return queryObj; },
      then(resolve) {
        const list = [...memoryEducation];
        list.sort((a, b) => a.displayOrder - b.displayOrder);
        resolve(list);
      },
    };
    return queryObj;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) return MongooseEducationModel.findById(id);
    return {
      then(resolve) {
        const found = memoryEducation.find((e) => e._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  findByIdAndUpdate: async (id, update, options = {}) => {
    if (!isDbInMemoryMode()) {
      return await MongooseEducationModel.findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
        ...options,
      });
    }
    const edu = memoryEducation.find((e) => e._id.toString() === id.toString());
    if (!edu) return null;
    Object.assign(edu, update);
    await edu.save();
    return edu;
  },

  findByIdAndDelete: async (id) => {
    if (!isDbInMemoryMode()) return await MongooseEducationModel.findByIdAndDelete(id);
    const idx = memoryEducation.findIndex((e) => e._id.toString() === id.toString());
    if (idx >= 0) {
      return memoryEducation.splice(idx, 1)[0];
    }
    return null;
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) return await MongooseEducationModel.create(data);
    const doc = new MemoryEducationDocument(data);
    await doc.save();
    return doc;
  },

  countDocuments: async () => {
    if (!isDbInMemoryMode()) return await MongooseEducationModel.countDocuments();
    return memoryEducation.length;
  },

  deleteMany: async () => {
    if (!isDbInMemoryMode()) return await MongooseEducationModel.deleteMany({});
    memoryEducation.length = 0;
    return { deletedCount: memoryEducation.length };
  },
};
