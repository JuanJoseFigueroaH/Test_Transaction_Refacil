import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IUserRepository } from '../../../domain/repositories/user.repository.interface';
import { User } from '../../../domain/entities/user.entity';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    return user ? this.toDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    return user ? this.toDomain(user) : null;
  }

  async create(id: string, initialBalance: number = 0): Promise<User> {
    const created = await this.prisma.user.create({
      data: {
        id,
        email: `${id}@temp.com`,
        password: 'temp',
        name: `User ${id}`,
        balance: initialBalance,
      },
    });

    return this.toDomain(created);
  }

  async createWithAuth(email: string, passwordHash: string, name: string): Promise<User> {
    const created = await this.prisma.user.create({
      data: {
        email,
        password: passwordHash,
        name,
        balance: 0,
      },
    });

    return this.toDomain(created);
  }

  async update(user: User): Promise<User> {
    const updated = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        balance: user.balance,
      },
    });

    return this.toDomain(updated);
  }

  async updateBalance(userId: string, balance: number): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { balance },
    });
  }

  async getPasswordHash(userId: string): Promise<string> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { password: true },
    });

    if (!user) {
      throw new Error('User not found');
    }

    return user.password;
  }

  async searchUsers(query: string, excludeUserId?: string): Promise<User[]> {
    const users = await this.prisma.user.findMany({
      where: {
        AND: [
          excludeUserId ? { id: { not: excludeUserId } } : {},
          {
            OR: [
              { name: { contains: query, mode: 'insensitive' } },
              { email: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      take: 10,
      orderBy: { name: 'asc' },
    });

    return users.map((user) => this.toDomain(user));
  }

  private toDomain(raw: any): User {
    return new User(
      raw.id,
      raw.email,
      raw.name,
      Number(raw.balance),
      raw.createdAt,
      raw.updatedAt,
    );
  }
}
