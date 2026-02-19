import { Test, TestingModule } from '@nestjs/testing';
import { GetTransactionsByUserHandler } from './get-transactions-by-user.handler';
import { GetTransactionsByUserQuery } from '../get-transactions-by-user.query';
import { TRANSACTION_REPOSITORY } from '../../../domain/repositories/transaction.repository.interface';
import { CACHE_SERVICE } from '../../services/cache.service.interface';
import { LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';
import { Transaction } from '../../../domain/entities/transaction.entity';
import { TransactionType } from '../../../domain/value-objects/transaction-type.value-object';

describe('GetTransactionsByUserHandler', () => {
  let handler: GetTransactionsByUserHandler;
  let transactionRepository: any;
  let cacheService: any;
  let logger: any;

  beforeEach(async () => {
    const mockTransactionRepository = {
      findByUserId: jest.fn(),
    };

    const mockCacheService = {
      get: jest.fn(),
      set: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetTransactionsByUserHandler,
        {
          provide: TRANSACTION_REPOSITORY,
          useValue: mockTransactionRepository,
        },
        {
          provide: CACHE_SERVICE,
          useValue: mockCacheService,
        },
        {
          provide: LOGGER_SERVICE,
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<GetTransactionsByUserHandler>(GetTransactionsByUserHandler);
    transactionRepository = module.get(TRANSACTION_REPOSITORY);
    cacheService = module.get(CACHE_SERVICE);
    logger = module.get(LOGGER_SERVICE);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  it('should return transactions from cache if available', async () => {
    const query = new GetTransactionsByUserQuery('user-1');
    const cachedTransactions = [
      Transaction.create('1', 'txn-1', 'user-1', 100, TransactionType.DEPOSIT, new Date()),
    ];

    cacheService.get.mockResolvedValue(cachedTransactions);

    const result = await handler.execute(query);

    expect(result).toEqual(cachedTransactions);
    expect(cacheService.get).toHaveBeenCalledWith('transactions:user:user-1');
    expect(transactionRepository.findByUserId).not.toHaveBeenCalled();
  });

  it('should fetch transactions from repository and cache them', async () => {
    const query = new GetTransactionsByUserQuery('user-1');
    const transactions = [
      Transaction.create('1', 'txn-1', 'user-1', 100, TransactionType.DEPOSIT, new Date()),
      Transaction.create('2', 'txn-2', 'user-1', 50, TransactionType.WITHDRAW, new Date()),
    ];

    cacheService.get.mockResolvedValue(null);
    transactionRepository.findByUserId.mockResolvedValue(transactions);

    const result = await handler.execute(query);

    expect(result).toEqual(transactions);
    expect(transactionRepository.findByUserId).toHaveBeenCalledWith('user-1');
    expect(cacheService.set).toHaveBeenCalledWith('transactions:user:user-1', transactions, 300);
  });
});
