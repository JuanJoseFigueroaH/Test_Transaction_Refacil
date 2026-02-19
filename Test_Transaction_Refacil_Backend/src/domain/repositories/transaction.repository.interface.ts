import { Transaction } from '../entities/transaction.entity';
import { PaginatedResult, PaginationOptions } from '../../shared/types/paginated-result';

export interface ITransactionRepository {
  save(transaction: Transaction): Promise<Transaction>;
  saveWithBalanceUpdate(
    transaction: Transaction,
    userId: string,
    newBalance: number,
  ): Promise<Transaction>;
  findByUserId(userId: string): Promise<Transaction[]>;
  findByUserIdPaginated(
    userId: string,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<Transaction>>;
  findByUserIdAndTimeRange(
    userId: string,
    startTime: Date,
    endTime: Date,
  ): Promise<Transaction[]>;
  findById(id: string): Promise<Transaction | null>;
  existsByTransactionId(transactionId: string): Promise<boolean>;
}

export const TRANSACTION_REPOSITORY = Symbol('ITransactionRepository');
