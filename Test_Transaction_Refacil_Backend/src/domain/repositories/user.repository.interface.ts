import { User } from '../entities/user.entity';

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  searchUsers(query: string, excludeUserId?: string): Promise<User[]>;
  create(id: string, initialBalance?: number): Promise<User>;
  createWithAuth(email: string, passwordHash: string, name: string): Promise<User>;
  update(user: User): Promise<User>;
  updateBalance(userId: string, newBalance: number): Promise<void>;
  getPasswordHash(userId: string): Promise<string>;
}

export const USER_REPOSITORY = Symbol('IUserRepository');
