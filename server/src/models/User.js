import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { isDbInMemoryMode } from '../config/db.js';

// In-Memory Document Store for zero-setup local dev/testing
const memoryUsers = [];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      default: 'Kush Agarwal',
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Please enter a valid email address',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false,
    },
    role: {
      type: String,
      enum: ['admin'],
      default: 'admin',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

const MongooseUserModel = mongoose.model('User', userSchema);

// In-Memory User Document Class simulating Mongoose document methods
class MemoryUserDocument {
  constructor(data) {
    this._id = data._id || new mongoose.Types.ObjectId().toString();
    this.name = data.name || 'Kush Agarwal';
    this.email = data.email.toLowerCase().trim();
    this.password = data.password;
    this.role = data.role || 'admin';
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.lastLogin = data.lastLogin || null;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  async save() {
    this.updatedAt = new Date();
    const idx = memoryUsers.findIndex((u) => u._id === this._id);
    if (idx >= 0) {
      memoryUsers[idx] = this;
    } else {
      memoryUsers.push(this);
    }
    return this;
  }

  toJSON() {
    const { password, ...sanitized } = this;
    return sanitized;
  }
}

// Unified User API
export const User = {
  findOne: (query) => {
    if (!isDbInMemoryMode()) {
      return MongooseUserModel.findOne(query);
    }

    const runner = {
      _select: null,
      select(fields) {
        runner._select = fields;
        return runner;
      },
      then(resolve) {
        let found = memoryUsers.find((u) => {
          if (query.email) return u.email.toLowerCase() === query.email.toLowerCase();
          if (query.role) return u.role === query.role;
          if (query._id) return u._id.toString() === query._id.toString();
          return true;
        });

        if (found) {
          resolve(found);
        } else {
          resolve(null);
        }
      },
    };
    return runner;
  },

  findById: (id) => {
    if (!isDbInMemoryMode()) {
      return MongooseUserModel.findById(id);
    }
    return {
      then(resolve) {
        const found = memoryUsers.find((u) => u._id.toString() === id.toString());
        resolve(found || null);
      },
    };
  },

  create: async (data) => {
    if (!isDbInMemoryMode()) {
      return await MongooseUserModel.create(data);
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(data.password, salt);

    const doc = new MemoryUserDocument({
      ...data,
      password: hashedPassword,
    });
    await doc.save();
    return doc;
  },

  countDocuments: async (query = {}) => {
    if (!isDbInMemoryMode()) {
      return await MongooseUserModel.countDocuments(query);
    }
    return memoryUsers.length;
  },
};
