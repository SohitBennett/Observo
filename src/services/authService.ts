// ==========================================
// FILE: src/services/authService.ts
// ==========================================
import bcrypt from 'bcryptjs';
import { ObjectId, Collection } from 'mongodb';
import { User, UserSession } from '../models/User';
import { generateToken } from '../middleware/auth';
import logger from '../utils/logger';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

class AuthService {
  private usersCollection: Collection<User> | null = null;
  private sessionsCollection: Collection<UserSession> | null = null;

  initialize(
    usersCollection: Collection<User>,
    sessionsCollection: Collection<UserSession>
  ) {
    this.usersCollection = usersCollection;
    this.sessionsCollection = sessionsCollection;
  }

  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    if (!this.usersCollection) {
      throw new Error('Auth service not initialized');
    }

    // Check if user exists
    const existingUser = await this.usersCollection.findOne({
      email: data.email,
    });

    if (existingUser) {
      throw new Error('User already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create user
    const user: User = {
      email: data.email,
      passwordHash,
      name: data.name,
      role: 'user',
      plan: 'free',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await this.usersCollection.insertOne(user);
    user._id = result.insertedId;

    // Generate token
    const token = generateToken(user._id, user.email, user.role);

    // Create session
    await this.createSession(user._id, token);

    logger.info(`User registered: ${user.email}`);

    return { user, token };
  }

  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    if (!this.usersCollection) {
      throw new Error('Auth service not initialized');
    }

    // Find user
    const user = await this.usersCollection.findOne({
      email: credentials.email,
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isValid = await bcrypt.compare(credentials.password, user.passwordHash);

    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = generateToken(user._id!, user.email, user.role);

    // Create session
    await this.createSession(user._id!, token);

    logger.info(`User logged in: ${user.email}`);

    return { user, token };
  }

  async logout(token: string): Promise<void> {
    if (!this.sessionsCollection) {
      throw new Error('Auth service not initialized');
    }

    await this.sessionsCollection.deleteOne({ token });
    logger.info('User logged out');
  }

  async verifySession(token: string): Promise<User | null> {
    if (!this.sessionsCollection || !this.usersCollection) {
      throw new Error('Auth service not initialized');
    }

    const session = await this.sessionsCollection.findOne({ token });

    if (!session || session.expiresAt < new Date()) {
      return null;
    }

    const user = await this.usersCollection.findOne({ _id: session.userId });
    return user;
  }

  private async createSession(userId: ObjectId, token: string): Promise<void> {
    if (!this.sessionsCollection) {
      throw new Error('Auth service not initialized');
    }

    const session: UserSession = {
      userId,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      createdAt: new Date(),
    };

    await this.sessionsCollection.insertOne(session);
  }
}

export default new AuthService();