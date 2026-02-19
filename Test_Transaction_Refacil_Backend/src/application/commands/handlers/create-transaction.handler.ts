import { CommandHandler, ICommandHandler, EventBus } from '@nestjs/cqrs';
import { Inject, BadRequestException, ConflictException } from '@nestjs/common';
import { CreateTransactionCommand } from '../create-transaction.command';
import { Transaction } from '../../../domain/entities/transaction.entity';
import { User } from '../../../domain/entities/user.entity';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
} from '../../../domain/repositories/transaction.repository.interface';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../domain/repositories/user.repository.interface';
import { IFraudDetectionService, FRAUD_DETECTION_SERVICE } from '../../services/fraud-detection.service.interface';
import { ILoggerService, LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';
import { ICacheService, CACHE_SERVICE } from '../../services/cache.service.interface';
import { TransactionCreatedEvent } from '../../../domain/events/transaction-created.event';
import { v4 as uuidv4 } from 'uuid';

@CommandHandler(CreateTransactionCommand)
export class CreateTransactionHandler
  implements ICommandHandler<CreateTransactionCommand>
{
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: ITransactionRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(FRAUD_DETECTION_SERVICE)
    private readonly fraudDetectionService: IFraudDetectionService,
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
    @Inject(CACHE_SERVICE)
    private readonly cacheService: ICacheService,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateTransactionCommand): Promise<Transaction> {
    this.logger.log(
      `Processing transaction: ${command.transactionId} for user: ${command.userId}`,
      'CreateTransactionHandler',
    );

    const exists = await this.transactionRepository.existsByTransactionId(
      command.transactionId,
    );
    if (exists) {
      this.logger.warn(
        `Duplicate transaction attempt: ${command.transactionId}`,
        'CreateTransactionHandler',
      );
      throw new ConflictException('Transaction ID already exists');
    }

    let user = await this.userRepository.findById(command.userId);
    if (!user) {
      this.logger.log(
        `Creating new user: ${command.userId}`,
        'CreateTransactionHandler',
      );
      user = User.create(command.userId, `${command.userId}@temp.com`, `User ${command.userId}`, 0);
      await this.userRepository.create(command.userId, 0);
    }

    if (command.type === 'withdraw' && user.hasInsufficientBalance(command.amount)) {
      this.logger.warn(
        `Insufficient balance for user: ${command.userId}`,
        'CreateTransactionHandler',
      );
      throw new BadRequestException('Insufficient balance');
    }

    const isFraudulent = await this.fraudDetectionService.detectFraud(
      command.userId,
      command.amount,
      command.timestamp,
    );

    if (isFraudulent) {
      this.logger.warn(
        `Fraudulent transaction detected for user: ${command.userId}`,
        'CreateTransactionHandler',
      );
      throw new BadRequestException('Suspicious transaction detected');
    }

    const transaction = Transaction.create(
      uuidv4(),
      command.transactionId,
      command.userId,
      command.amount,
      command.type,
      command.timestamp,
    );

    if (transaction.isDeposit()) {
      user.deposit(command.amount);
    } else {
      user.withdraw(command.amount);
    }

    const savedTransaction = await this.transactionRepository.saveWithBalanceUpdate(
      transaction,
      user.id,
      user.balance,
    );

    // Invalidate cache for this user
    await this.cacheService.del(`transactions:user:${command.userId}`);
    await this.cacheService.del(`balance:user:${command.userId}`);

    this.eventBus.publish(
      new TransactionCreatedEvent(
        savedTransaction.transactionId,
        savedTransaction.userId,
        savedTransaction.amount,
        savedTransaction.type,
        savedTransaction.timestamp,
      ),
    );

    this.logger.log(
      `Transaction processed successfully: ${command.transactionId}`,
      'CreateTransactionHandler',
    );

    return savedTransaction;
  }
}
