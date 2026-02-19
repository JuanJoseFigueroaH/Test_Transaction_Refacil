import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { FraudDetectionService } from './fraud-detection.service';
import { TRANSACTION_REPOSITORY } from '../../domain/repositories/transaction.repository.interface';
import { LOGGER_SERVICE } from '../../shared/logger/logger.service.interface';
import { Transaction } from '../../domain/entities/transaction.entity';
import { TransactionType } from '../../domain/value-objects/transaction-type.value-object';

describe('FraudDetectionService', () => {
  let service: FraudDetectionService;
  let transactionRepository: any;
  let logger: any;

  beforeEach(async () => {
    const mockTransactionRepository = {
      findByUserIdAndTimeRange: jest.fn(),
    };

    const mockLogger = {
      warn: jest.fn(),
    };

    const mockConfigService = {
      get: jest.fn((key: string, defaultValue: any) => {
        const config = {
          FRAUD_DETECTION_AMOUNT_THRESHOLD: 10000,
          FRAUD_DETECTION_TIME_WINDOW_MINUTES: 5,
          FRAUD_DETECTION_TRANSACTION_COUNT: 3,
        };
        return config[key] || defaultValue;
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FraudDetectionService,
        {
          provide: TRANSACTION_REPOSITORY,
          useValue: mockTransactionRepository,
        },
        {
          provide: LOGGER_SERVICE,
          useValue: mockLogger,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<FraudDetectionService>(FraudDetectionService);
    transactionRepository = module.get(TRANSACTION_REPOSITORY);
    logger = module.get(LOGGER_SERVICE);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should detect fraud for high amount transaction', async () => {
    const result = await service.detectFraud('user-1', 15000, new Date());

    expect(result).toBe(true);
    expect(logger.warn).toHaveBeenCalled();
  });

  it('should not detect fraud for normal amount transaction', async () => {
    transactionRepository.findByUserIdAndTimeRange.mockResolvedValue([]);

    const result = await service.detectFraud('user-1', 100, new Date());

    expect(result).toBe(false);
  });

  it('should detect fraud for multiple high-value transactions in short time', async () => {
    const recentTransactions = [
      Transaction.create('1', 'txn-1', 'user-1', 4000, TransactionType.DEPOSIT, new Date()),
      Transaction.create('2', 'txn-2', 'user-1', 4000, TransactionType.DEPOSIT, new Date()),
      Transaction.create('3', 'txn-3', 'user-1', 4000, TransactionType.DEPOSIT, new Date()),
    ];

    transactionRepository.findByUserIdAndTimeRange.mockResolvedValue(recentTransactions);

    const result = await service.detectFraud('user-1', 100, new Date());

    expect(result).toBe(true);
  });

  it('should not detect fraud for few transactions below threshold', async () => {
    const recentTransactions = [
      Transaction.create('1', 'txn-1', 'user-1', 100, TransactionType.DEPOSIT, new Date()),
    ];

    transactionRepository.findByUserIdAndTimeRange.mockResolvedValue(recentTransactions);

    const result = await service.detectFraud('user-1', 100, new Date());

    expect(result).toBe(false);
  });
});
