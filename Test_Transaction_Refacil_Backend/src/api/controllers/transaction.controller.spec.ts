import { Test, TestingModule } from '@nestjs/testing';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { TransactionController } from './transaction.controller';
import { CreateTransactionDto } from '../../application/dtos/create-transaction.dto';
import { TransactionType } from '../../domain/value-objects/transaction-type.value-object';
import { Transaction } from '../../domain/entities/transaction.entity';
import { User } from '../../domain/entities/user.entity';

describe('TransactionController', () => {
  let controller: TransactionController;
  let commandBus: CommandBus;
  let queryBus: QueryBus;

  beforeEach(async () => {
    const mockCommandBus = {
      execute: jest.fn(),
    };

    const mockQueryBus = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionController],
      providers: [
        {
          provide: CommandBus,
          useValue: mockCommandBus,
        },
        {
          provide: QueryBus,
          useValue: mockQueryBus,
        },
      ],
    }).compile();

    controller = module.get<TransactionController>(TransactionController);
    commandBus = module.get<CommandBus>(CommandBus);
    queryBus = module.get<QueryBus>(QueryBus);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createTransaction', () => {
    it('should create a transaction successfully', async () => {
      const dto: CreateTransactionDto = {
        transaction_id: 'txn-123',
        user_id: 'user-1',
        amount: 100,
        type: TransactionType.DEPOSIT,
        timestamp: new Date().toISOString(),
      };

      const transaction = Transaction.create(
        '1',
        'txn-123',
        'user-1',
        100,
        TransactionType.DEPOSIT,
        new Date(),
      );

      jest.spyOn(commandBus, 'execute').mockResolvedValue(transaction);

      const mockUser = { userId: 'user-1', email: 'user@example.com' };
      const result = await controller.createTransaction(dto, mockUser);

      expect(result.statusCode).toBe(201);
      expect(result.message).toBe('Transaction created successfully');
      expect(result.data).toBeDefined();
      expect(commandBus.execute).toHaveBeenCalled();
    });
  });

  describe('getTransactionsByUser', () => {
    it('should return transactions for a user', async () => {
      const transactions = [
        Transaction.create('1', 'txn-1', 'user-1', 100, TransactionType.DEPOSIT, new Date()),
        Transaction.create('2', 'txn-2', 'user-1', 50, TransactionType.WITHDRAW, new Date()),
      ];

      jest.spyOn(queryBus, 'execute').mockResolvedValue(transactions);

      const mockUser = { userId: 'user-1', email: 'user@example.com' };
      const result = await controller.getTransactionsByUser('user-1', mockUser);

      expect(result.statusCode).toBe(200);
      expect(result.message).toBe('Transactions retrieved successfully');
      expect(result.data).toHaveLength(2);
      expect(queryBus.execute).toHaveBeenCalled();
    });
  });

  describe('getUserBalance', () => {
    it('should return user balance', async () => {
      const user = User.create('user-1', 'user@example.com', 'Test User', 1000);

      jest.spyOn(queryBus, 'execute').mockResolvedValue(user);

      const mockUser = { userId: 'user-1', email: 'user@example.com' };
      const result = await controller.getUserBalance('user-1', mockUser);

      expect(result.statusCode).toBe(200);
      expect(result.message).toBe('Balance retrieved successfully');
      expect(result.data).toBeDefined();
      expect(result.data?.userId).toBe('user-1');
      expect(result.data?.balance).toBe(1000);
      expect(queryBus.execute).toHaveBeenCalled();
    });
  });
});
