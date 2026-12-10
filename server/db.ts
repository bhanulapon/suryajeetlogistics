import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { UserModel, UserRole } from './models/User';

export interface StoredUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  failedLoginAttempts: number;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface SafeUserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  failedLoginAttempts: number;
  lastLoginAt: string | null;
  createdAt: string;
}

const memoryUsers = new Map<string, StoredUserRecord>();
let mongoConnected = false;

export function isMongoConnected(): boolean {
  return mongoConnected && mongoose.connection.readyState === 1;
}

function normalizeEnvValue(raw: string | undefined): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export async function connectDatabase(): Promise<void> {
  const uri = normalizeEnvValue(
    process.env.MONGODB_URI || process.env.mongodb_uri || process.env.MONGO_URI
  );
  if (!uri) {
    console.warn(
      '[Suryajeet Logistics] MONGODB_URI not set. Using in-memory store until MongoDB is configured.'
    );
    return;
  }

  if (!/^mongodb(\+srv)?:\/\//i.test(uri)) {
    mongoConnected = false;
    console.warn(
      '[Suryajeet Logistics] MONGODB_URI must start with "mongodb://" or "mongodb+srv://". Using in-memory store until updated in Settings -> Secrets.'
    );
    return;
  }

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    mongoConnected = true;
    console.log('[Suryajeet Logistics] Connected to MongoDB via Mongoose.');
  } catch (err) {
    mongoConnected = false;
    console.warn(
      '[Suryajeet Logistics] Could not reach MongoDB; using in-memory store:',
      err instanceof Error ? err.message : 'Unknown error'
    );
  }
}

export function toSafeUser(record: StoredUserRecord): SafeUserDTO {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    failedLoginAttempts: record.failedLoginAttempts,
    lastLoginAt: record.lastLoginAt,
    createdAt: record.createdAt,
  };
}

export const userRepository = {
  async findByEmailWithPassword(email: string): Promise<StoredUserRecord | null> {
    const normalized = email.trim().toLowerCase();
    if (isMongoConnected()) {
      const doc = await UserModel.findOne({ email: normalized }).select('+password').exec();
      if (!doc) return null;
      return {
        id: String(doc._id),
        name: doc.name,
        email: doc.email,
        passwordHash: doc.password,
        role: doc.role,
        failedLoginAttempts: doc.failedLoginAttempts,
        lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
      };
    }

    for (const user of memoryUsers.values()) {
      if (user.email === normalized) {
        return user;
      }
    }
    return null;
  },

  async findById(id: string): Promise<SafeUserDTO | null> {
    if (isMongoConnected()) {
      if (!mongoose.isValidObjectId(id)) return null;
      const doc = await UserModel.findById(id).exec();
      if (!doc) return null;
      return {
        id: String(doc._id),
        name: doc.name,
        email: doc.email,
        role: doc.role,
        failedLoginAttempts: doc.failedLoginAttempts,
        lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
      };
    }

    const user = memoryUsers.get(id);
    return user ? toSafeUser(user) : null;
  },

  async hasAnyAdmin(): Promise<boolean> {
    if (isMongoConnected()) {
      const count = await UserModel.countDocuments({
        role: { $in: ['admin', 'superadmin'] },
      }).exec();
      return count > 0;
    }

    for (const user of memoryUsers.values()) {
      if (user.role === 'admin' || user.role === 'superadmin') {
        return true;
      }
    }
    return false;
  },

  async createUser(params: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }): Promise<SafeUserDTO> {
    const normalizedEmail = params.email.trim().toLowerCase();
    const trimmedName = params.name.trim();

    if (isMongoConnected()) {
      const created = await UserModel.create({
        name: trimmedName,
        email: normalizedEmail,
        password: params.password, // Hashed by Mongoose pre-save bcrypt hook
        role: params.role,
        failedLoginAttempts: 0,
      });
      return {
        id: String(created._id),
        name: created.name,
        email: created.email,
        role: created.role,
        failedLoginAttempts: created.failedLoginAttempts,
        lastLoginAt: created.lastLoginAt ? created.lastLoginAt.toISOString() : null,
        createdAt: created.createdAt.toISOString(),
      };
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(params.password, salt);
    const record: StoredUserRecord = {
      id: crypto.randomUUID(),
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      role: params.role,
      failedLoginAttempts: 0,
      lastLoginAt: null,
      createdAt: new Date().toISOString(),
    };
    memoryUsers.set(record.id, record);
    return toSafeUser(record);
  },

  async incrementFailedAttempts(id: string): Promise<number> {
    if (isMongoConnected()) {
      const updated = await UserModel.findByIdAndUpdate(
        id,
        { $inc: { failedLoginAttempts: 1 } },
        { new: true }
      ).exec();
      return updated?.failedLoginAttempts ?? 0;
    }

    const user = memoryUsers.get(id);
    if (!user) return 0;
    user.failedLoginAttempts += 1;
    return user.failedLoginAttempts;
  },

  async recordSuccessfulLogin(id: string): Promise<SafeUserDTO | null> {
    const now = new Date();
    if (isMongoConnected()) {
      const updated = await UserModel.findByIdAndUpdate(
        id,
        { $set: { failedLoginAttempts: 0, lastLoginAt: now } },
        { new: true }
      ).exec();
      if (!updated) return null;
      return {
        id: String(updated._id),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        failedLoginAttempts: updated.failedLoginAttempts,
        lastLoginAt: updated.lastLoginAt ? updated.lastLoginAt.toISOString() : null,
        createdAt: updated.createdAt.toISOString(),
      };
    }

    const user = memoryUsers.get(id);
    if (!user) return null;
    user.failedLoginAttempts = 0;
    user.lastLoginAt = now.toISOString();
    return toSafeUser(user);
  },

  async listAllSafeUsers(): Promise<SafeUserDTO[]> {
    if (isMongoConnected()) {
      const docs = await UserModel.find({})
        .sort({ createdAt: -1 })
        .limit(100)
        .exec();
      return docs.map((doc) => ({
        id: String(doc._id),
        name: doc.name,
        email: doc.email,
        role: doc.role,
        failedLoginAttempts: doc.failedLoginAttempts,
        lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
        createdAt: doc.createdAt.toISOString(),
      }));
    }

    return Array.from(memoryUsers.values())
      .map(toSafeUser)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
};
