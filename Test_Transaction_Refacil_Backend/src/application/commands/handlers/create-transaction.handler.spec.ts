import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException } from '@nestjs/common';
import { CreateTransactionHandler } from './create-transaction.handler';
import { CreateTransactionCommand } from '../create-transaction.command';
import { TRANSACTION_REPOSITORY } from '../../../domain/repositories/transaction.repository.interface';
import { USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { FRAUD_DETECTION_SERVICE } from '../../services/fraud-detection.service.interface';
import { LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';
import { TransactionType } from '../../../domain/value-objects/transaction-type.value-object';
import { User } from '../../../domain/entities/user.entity';

describe('CreateTransactionHandler', () => {
  let handler: CreateTransactionHandler;
  let transactionRepository: any;
  let userRepository: any;
  let fraudDetectionService: any;
  let logger: any;

  beforeEach(async () => {
    const mockTransactionRepository = {
      existsByTransactionId: jest.fn(),
      save: jest.fn(),
    };

    const mockUserRepository = {
      findById: jest.fn(),
      save: jest.fn(),
      updateBalance: jest.fn(),
    };

    const mockFraudDetectionService = {
      detectFraud: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateTransactionHandler,
        {
          provide: TRANSACTION_REPOSITORY,
          useValue: mockTransactionRepository,
        },
        {
          provide: USER_REPOSITORY,
          useValue: mockUserRepository,
        },
        {
          provide: FRAUD_DETECTION_SERVICE,
          useValue: mockFraudDetectionService,
        },
        {
          provide: LOGGER_SERVICE,
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<CreateTransactionHandler>(CreateTransactionHandler);
    transactionRepository = module.get(TRANSACTION_REPOSITORY);
    userRepository = module.get(USER_REPOSITORY);
    fraudDetectionService = module.get(FRAUD_DETECTION_SERVICE);
    logger = module.get(LOGGER_SERVICE);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  it('should create a deposit transaction successfully', async () => {
    const command = new CreateTransactionCommand(
      'txn-123',
      'user-1',
      100,
      TransactionType.DEPOSIT,
      new Date(),
    );

    const user = User.create('user-1', 'user@example.com', 'Test User', 0);
    const savedTransaction = {
      id: '1',
      transactionId: 'txn-123',
      userId: 'user-1',
      amount: 100,
      type: TransactionType.DEPOSIT,
      timestamp: new Date(),
    };

    transactionRepository.existsByTransactionId.mockResolvedValue(false);
    userRepository.findById.mockResolvedValue(user);
    fraudDetectionService.detectFraud.mockResolvedValue(false);
    transactionRepository.save.mockResolvedValue(savedTransaction);
    userRepository.updateBalance.mockResolvedValue(user);

    const result = await handler.execute(command);

    expect(result).toBeDefined();
    expect(transactionRepository.save).toHaveBeenCalled();
    expect(userRepository.updateBalance).toHaveBeenCalledWith('user-1', 100);
  });

  it('should throw ConflictException for duplicate transaction ID', async () => {
    const command = new CreateTransactionCommand(
      'txn-123',
      'user-1',
      100,
      TransactionType.DEPOSIT,
      new Date(),
    );

    transactionRepository.existsByTransactionId.mockResolvedValue(true);

    await expect(handler.execute(command)).rejects.toThrow(ConflictException);
  });

  it('should throw BadRequestException for insufficient balance on withdraw', async () => {
    const command = new CreateTransactionCommand(
      'txn-123',
      'user-1',
      100,
      TransactionType.WITHDRAW,
      new Date(),
    );

    const user = User.create('user-1', 'user@example.com', 'Test User', 50);

    transactionRepository.existsByTransactionId.mockResolvedValue(false);
    userRepository.findById.mockResolvedValue(user);

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should throw BadRequestException for fraudulent transaction', async () => {
    const command = new CreateTransactionCommand(
      'txn-123',
      'user-1',
      100,
      TransactionType.DEPOSIT,
      new Date(),
    );

    const user = User.create('user-1', 'user@example.com', 'Test User', 0);

    transactionRepository.existsByTransactionId.mockResolvedValue(false);
    userRepository.findById.mockResolvedValue(user);
    fraudDetectionService.detectFraud.mockResolvedValue(true);

    await expect(handler.execute(command)).rejects.toThrow(BadRequestException);
  });

  it('should create new user if not exists', async () => {
    const command = new CreateTransactionCommand(
      'txn-123',
      'user-1',
      100,
      TransactionType.DEPOSIT,
      new Date(),
    );

    const savedTransaction = {
      id: '1',
      transactionId: 'txn-123',
      userId: 'user-1',
      amount: 100,
      type: TransactionType.DEPOSIT,
      timestamp: new Date(),
    };

    transactionRepository.existsByTransactionId.mockResolvedValue(false);
    userRepository.findById.mockResolvedValue(null);
    userRepository.save.mockResolvedValue(User.create('user-1', 'user@example.com', 'Test User', 0));
    fraudDetectionService.detectFraud.mockResolvedValue(false);
    transactionRepository.save.mockResolvedValue(savedTransaction);
    userRepository.updateBalance.mockResolvedValue(User.create('user-1', 'user@example.com', 'Test User', 100));

    const result = await handler.execute(command);

    expect(result).toBeDefined();
    expect(userRepository.save).toHaveBeenCalled();
  });
});
