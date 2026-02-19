import { Test, TestingModule } from '@nestjs/testing';
import { TransactionRepository } from './transaction.repository';
import { PrismaService } from '../prisma/prisma.service';
import { Transaction } from '../../../domain/entities/transaction.entity';
import { TransactionType } from '../../../domain/value-objects/transaction-type.value-object';

describe('TransactionRepository', () => {
  let repository: TransactionRepository;
  let prismaService: PrismaService;

  const mockPrismaService = {
    transaction: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    user: {
      update: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionRepository,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<TransactionRepository>(TransactionRepository);
    prismaService = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  describe('save', () => {
    it('should save a transaction correctly', async () => {
      const transaction = Transaction.create(
        'tx-id-1',
        'txn-001',
        'user-1',
        100,
        TransactionType.DEPOSIT,
        new Date('2024-01-01'),
      );

      const mockCreated = {
        id: 'tx-id-1',
        transactionId: 'txn-001',
        userId: 'user-1',
        amount: 100,
        type: 'deposit',
        timestamp: new Date('2024-01-01'),
        createdAt: new Date(),
      };

      mockPrismaService.transaction.create.mockResolvedValue(mockCreated);

      const result = await repository.save(transaction);

      expect(mockPrismaService.transaction.create).toHaveBeenCalledWith({
        data: {
          id: transaction.id,
          transactionId: transaction.transactionId,
          userId: transaction.userId,
          amount: transaction.amount,
          type: transaction.type,
          timestamp: transaction.timestamp,
        },
      });
      expect(result).toBeInstanceOf(Transaction);
      expect(result.transactionId).toBe('txn-001');
    });
  });

  describe('findByUserId', () => {
    it('should return transactions for a user', async () => {
      const mockTransactions = [
        {
          id: 'tx-1',
          transactionId: 'txn-001',
          userId: 'user-1',
          amount: 100,
          type: 'deposit',
          timestamp: new Date(),
          createdAt: new Date(),
        },
        {
          id: 'tx-2',
          transactionId: 'txn-002',
          userId: 'user-1',
          amount: 50,
          type: 'withdraw',
          timestamp: new Date(),
          createdAt: new Date(),
        },
      ];

      mockPrismaService.transaction.findMany.mockResolvedValue(mockTransactions);

      const result = await repository.findByUserId('user-1');

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { timestamp: 'desc' },
      });
      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Transaction);
    });

    it('should return empty array when no transactions found', async () => {
      mockPrismaService.transaction.findMany.mockResolvedValue([]);

      const result = await repository.findByUserId('user-nonexistent');

      expect(result).toHaveLength(0);
    });
  });

  describe('findByUserIdPaginated', () => {
    it('should return paginated transactions', async () => {
      const mockTransactions = [
        {
          id: 'tx-1',
          transactionId: 'txn-001',
          userId: 'user-1',
          amount: 100,
          type: 'deposit',
          timestamp: new Date(),
          createdAt: new Date(),
        },
      ];

      mockPrismaService.transaction.findMany.mockResolvedValue(mockTransactions);
      mockPrismaService.transaction.count.mockResolvedValue(15);

      const result = await repository.findByUserIdPaginated('user-1', { page: 2, limit: 5 });

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { timestamp: 'desc' },
        skip: 5,
        take: 5,
      });
      expect(result.meta.total).toBe(15);
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(5);
      expect(result.meta.totalPages).toBe(3);
      expect(result.meta.hasNextPage).toBe(true);
      expect(result.meta.hasPreviousPage).toBe(true);
    });

    it('should use default pagination values', async () => {
      mockPrismaService.transaction.findMany.mockResolvedValue([]);
      mockPrismaService.transaction.count.mockResolvedValue(0);

      await repository.findByUserIdPaginated('user-1');

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { timestamp: 'desc' },
        skip: 0,
        take: 10,
      });
    });
  });

  describe('findById', () => {
    it('should return transaction when found', async () => {
      const mockTransaction = {
        id: 'tx-1',
        transactionId: 'txn-001',
        userId: 'user-1',
        amount: 100,
        type: 'deposit',
        timestamp: new Date(),
        createdAt: new Date(),
      };

      mockPrismaService.transaction.findUnique.mockResolvedValue(mockTransaction);

      const result = await repository.findById('tx-1');

      expect(mockPrismaService.transaction.findUnique).toHaveBeenCalledWith({
        where: { id: 'tx-1' },
      });
      expect(result).toBeInstanceOf(Transaction);
    });

    it('should return null when not found', async () => {
      mockPrismaService.transaction.findUnique.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });
  });

  describe('existsByTransactionId', () => {
    it('should return true when transaction exists', async () => {
      mockPrismaService.transaction.count.mockResolvedValue(1);

      const result = await repository.existsByTransactionId('txn-001');

      expect(mockPrismaService.transaction.count).toHaveBeenCalledWith({
        where: { transactionId: 'txn-001' },
      });
      expect(result).toBe(true);
    });

    it('should return false when transaction does not exist', async () => {
      mockPrismaService.transaction.count.mockResolvedValue(0);

      const result = await repository.existsByTransactionId('txn-nonexistent');

      expect(result).toBe(false);
    });
  });

  describe('saveWithBalanceUpdate', () => {
    it('should save transaction and update balance atomically', async () => {
      const transaction = Transaction.create(
        'tx-id-1',
        'txn-001',
        'user-1',
        100,
        TransactionType.DEPOSIT,
        new Date(),
      );

      const mockCreated = {
        id: 'tx-id-1',
        transactionId: 'txn-001',
        userId: 'user-1',
        amount: 100,
        type: 'deposit',
        timestamp: new Date(),
        createdAt: new Date(),
      };

      mockPrismaService.$transaction.mockResolvedValue([mockCreated, {}]);

      const result = await repository.saveWithBalanceUpdate(transaction, 'user-1', 500);

      expect(mockPrismaService.$transaction).toHaveBeenCalled();
      expect(result).toBeInstanceOf(Transaction);
    });
  });

  describe('findByUserIdAndTimeRange', () => {
    it('should return transactions within time range', async () => {
      const startTime = new Date('2024-01-01');
      const endTime = new Date('2024-01-31');
      const mockTransactions = [
        {
          id: 'tx-1',
          transactionId: 'txn-001',
          userId: 'user-1',
          amount: 100,
          type: 'deposit',
          timestamp: new Date('2024-01-15'),
          createdAt: new Date(),
        },
      ];

      mockPrismaService.transaction.findMany.mockResolvedValue(mockTransactions);

      const result = await repository.findByUserIdAndTimeRange('user-1', startTime, endTime);

      expect(mockPrismaService.transaction.findMany).toHaveBeenCalledWith({
        where: {
          userId: 'user-1',
          timestamp: {
            gte: startTime,
            lte: endTime,
          },
        },
        orderBy: { timestamp: 'desc' },
      });
      expect(result).toHaveLength(1);
    });
  });
});
