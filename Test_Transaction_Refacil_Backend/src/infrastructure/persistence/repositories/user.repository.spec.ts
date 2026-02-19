import { Test, TestingModule } from '@nestjs/testing';
import { UserRepository } from './user.repository';
import { PrismaService } from '../prisma/prisma.service';
import { User } from '../../../domain/entities/user.entity';

describe('UserRepository', () => {
  let repository: UserRepository;
  let prismaService: PrismaService;

  const mockPrismaService = {
    user: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserRepository,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<UserRepository>(UserRepository);
    prismaService = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
        password: 'hashedpassword',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await repository.findById('user-1');

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
      });
      expect(result).toBeInstanceOf(User);
      expect(result?.id).toBe('user-1');
      expect(result?.email).toBe('test@example.com');
    });

    it('should return null when user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    it('should return user when found by email', async () => {
      const mockUser = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test User',
        balance: 100,
        password: 'hashedpassword',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.findUnique.mockResolvedValue(mockUser);

      const result = await repository.findByEmail('test@example.com');

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(result).toBeInstanceOf(User);
    });

    it('should return null when email not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      const result = await repository.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a user with default values', async () => {
      const mockCreated = {
        id: 'user-1',
        email: 'user-1@temp.com',
        name: 'User user-1',
        balance: 0,
        password: 'temp',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.create.mockResolvedValue(mockCreated);

      const result = await repository.create('user-1');

      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          id: 'user-1',
          email: 'user-1@temp.com',
          password: 'temp',
          name: 'User user-1',
          balance: 0,
        },
      });
      expect(result).toBeInstanceOf(User);
    });

    it('should create a user with initial balance', async () => {
      const mockCreated = {
        id: 'user-1',
        email: 'user-1@temp.com',
        name: 'User user-1',
        balance: 500,
        password: 'temp',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.create.mockResolvedValue(mockCreated);

      const result = await repository.create('user-1', 500);

      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          id: 'user-1',
          email: 'user-1@temp.com',
          password: 'temp',
          name: 'User user-1',
          balance: 500,
        },
      });
      expect(result.balance).toBe(500);
    });
  });

  describe('createWithAuth', () => {
    it('should create a user with authentication data', async () => {
      const mockCreated = {
        id: 'generated-uuid',
        email: 'newuser@example.com',
        name: 'New User',
        balance: 0,
        password: 'hashedpassword',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.create.mockResolvedValue(mockCreated);

      const result = await repository.createWithAuth(
        'newuser@example.com',
        'hashedpassword',
        'New User',
      );

      expect(mockPrismaService.user.create).toHaveBeenCalledWith({
        data: {
          email: 'newuser@example.com',
          password: 'hashedpassword',
          name: 'New User',
          balance: 0,
        },
      });
      expect(result).toBeInstanceOf(User);
      expect(result.email).toBe('newuser@example.com');
    });
  });

  describe('update', () => {
    it('should update user balance', async () => {
      const user = new User('user-1', 'test@example.com', 'Test', 200, new Date(), new Date());

      const mockUpdated = {
        id: 'user-1',
        email: 'test@example.com',
        name: 'Test',
        balance: 200,
        password: 'hash',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockPrismaService.user.update.mockResolvedValue(mockUpdated);

      const result = await repository.update(user);

      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { balance: 200 },
      });
      expect(result).toBeInstanceOf(User);
    });
  });

  describe('updateBalance', () => {
    it('should update user balance directly', async () => {
      mockPrismaService.user.update.mockResolvedValue({});

      await repository.updateBalance('user-1', 300);

      expect(mockPrismaService.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { balance: 300 },
      });
    });
  });

  describe('getPasswordHash', () => {
    it('should return password hash for user', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue({
        password: 'hashedpassword123',
      });

      const result = await repository.getPasswordHash('user-1');

      expect(mockPrismaService.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        select: { password: true },
      });
      expect(result).toBe('hashedpassword123');
    });

    it('should throw error when user not found', async () => {
      mockPrismaService.user.findUnique.mockResolvedValue(null);

      await expect(repository.getPasswordHash('nonexistent')).rejects.toThrow('User not found');
    });
  });

  describe('searchUsers', () => {
    it('should search users by name or email', async () => {
      const mockUsers = [
        {
          id: 'user-1',
          email: 'john@example.com',
          name: 'John Doe',
          balance: 100,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'user-2',
          email: 'jane@example.com',
          name: 'Jane Doe',
          balance: 200,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.user.findMany.mockResolvedValue(mockUsers);

      const result = await repository.searchUsers('doe');

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {
          AND: [
            {},
            {
              OR: [
                { name: { contains: 'doe', mode: 'insensitive' } },
                { email: { contains: 'doe', mode: 'insensitive' } },
              ],
            },
          ],
        },
        take: 10,
        orderBy: { name: 'asc' },
      });
      expect(result).toHaveLength(2);
    });

    it('should exclude specified user from search results', async () => {
      mockPrismaService.user.findMany.mockResolvedValue([]);

      await repository.searchUsers('test', 'exclude-user-id');

      expect(mockPrismaService.user.findMany).toHaveBeenCalledWith({
        where: {
          AND: [
            { id: { not: 'exclude-user-id' } },
            {
              OR: [
                { name: { contains: 'test', mode: 'insensitive' } },
                { email: { contains: 'test', mode: 'insensitive' } },
              ],
            },
          ],
        },
        take: 10,
        orderBy: { name: 'asc' },
      });
    });
  });
});
