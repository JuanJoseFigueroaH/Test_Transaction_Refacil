import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { GetTransactionsByUserQuery } from '../get-transactions-by-user.query';
import { Transaction } from '../../../domain/entities/transaction.entity';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
} from '../../../domain/repositories/transaction.repository.interface';
import { ICacheService, CACHE_SERVICE } from '../../services/cache.service.interface';
import { ILoggerService, LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';

@QueryHandler(GetTransactionsByUserQuery)
export class GetTransactionsByUserHandler
  implements IQueryHandler<GetTransactionsByUserQuery>
{
  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: ITransactionRepository,
    @Inject(CACHE_SERVICE)
    private readonly cacheService: ICacheService,
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
  ) {}

  async execute(query: GetTransactionsByUserQuery): Promise<Transaction[]> {
    this.logger.log(
      `Fetching transactions for user: ${query.userId}`,
      'GetTransactionsByUserHandler',
    );

    const cacheKey = `transactions:user:${query.userId}`;
    const cached = await this.cacheService.get<Transaction[]>(cacheKey);

    if (cached) {
      this.logger.log(
        `Returning cached transactions for user: ${query.userId}`,
        'GetTransactionsByUserHandler',
      );
      return cached;
    }

    const transactions = await this.transactionRepository.findByUserId(
      query.userId,
    );

    await this.cacheService.set(cacheKey, transactions, 300);

    return transactions;
  }
}
