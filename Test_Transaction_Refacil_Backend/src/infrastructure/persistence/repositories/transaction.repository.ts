import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ITransactionRepository } from '../../../domain/repositories/transaction.repository.interface';
import { Transaction } from '../../../domain/entities/transaction.entity';
import { TransactionType } from '../../../domain/value-objects/transaction-type.value-object';
import { PaginatedResult, PaginationOptions, createPaginatedResult } from '../../../shared/types/paginated-result';

@Injectable()
export class TransactionRepository implements ITransactionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(transaction: Transaction): Promise<Transaction> {
    const created = await this.prisma.transaction.create({
      data: {
        id: transaction.id,
        transactionId: transaction.transactionId,
        userId: transaction.userId,
        amount: transaction.amount,
        type: transaction.type,
        timestamp: transaction.timestamp,
      },
    });

    return this.toDomain(created);
  }

  async findByUserId(userId: string): Promise<Transaction[]> {
    const transactions = await this.prisma.transaction.findMany({
      where: { userId },
      orderBy: { timestamp: 'desc' },
    });

    return transactions.map(this.toDomain);
  }

  async findByUserIdPaginated(
    userId: string,
    options?: PaginationOptions,
  ): Promise<PaginatedResult<Transaction>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.transaction.count({
        where: { userId },
      }),
    ]);

    return createPaginatedResult(
      transactions.map(this.toDomain),
      total,
      page,
      limit,
    );
  }

  async findByUserIdAndTimeRange(
    userId: string,
    startTime: Date,
    endTime: Date,
  ): Promise<Transaction[]> {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        userId,
        timestamp: {
          gte: startTime,
          lte: endTime,
        },
      },
      orderBy: { timestamp: 'desc' },
    });

    return transactions.map(this.toDomain);
  }

  async findById(id: string): Promise<Transaction | null> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
    });

    return transaction ? this.toDomain(transaction) : null;
  }

  async existsByTransactionId(transactionId: string): Promise<boolean> {
    const count = await this.prisma.transaction.count({
      where: { transactionId },
    });

    return count > 0;
  }

  async saveWithBalanceUpdate(
    transaction: Transaction,
    userId: string,
    newBalance: number,
  ): Promise<Transaction> {
    const [created] = await this.prisma.$transaction([
      this.prisma.transaction.create({
        data: {
          id: transaction.id,
          transactionId: transaction.transactionId,
          userId: transaction.userId,
          amount: transaction.amount,
          type: transaction.type,
          timestamp: transaction.timestamp,
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { balance: newBalance },
      }),
    ]);

    return this.toDomain(created);
  }

  private toDomain(raw: any): Transaction {
    return new Transaction(
      raw.id,
      raw.transactionId,
      raw.userId,
      Number(raw.amount),
      raw.type as TransactionType,
      raw.timestamp,
      raw.createdAt,
    );
  }
}
