import { Injectable, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IFraudDetectionService } from '../../application/services/fraud-detection.service.interface';
import {
  ITransactionRepository,
  TRANSACTION_REPOSITORY,
} from '../../domain/repositories/transaction.repository.interface';
import { ILoggerService, LOGGER_SERVICE } from '../../shared/logger/logger.service.interface';

@Injectable()
export class FraudDetectionService implements IFraudDetectionService {
  private readonly amountThreshold: number;
  private readonly timeWindowMinutes: number;
  private readonly transactionCountThreshold: number;

  constructor(
    @Inject(TRANSACTION_REPOSITORY)
    private readonly transactionRepository: ITransactionRepository,
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
    private readonly configService: ConfigService,
  ) {
    this.amountThreshold = this.configService.get<number>(
      'FRAUD_DETECTION_AMOUNT_THRESHOLD',
      10000,
    );
    this.timeWindowMinutes = this.configService.get<number>(
      'FRAUD_DETECTION_TIME_WINDOW_MINUTES',
      5,
    );
    this.transactionCountThreshold = this.configService.get<number>(
      'FRAUD_DETECTION_TRANSACTION_COUNT',
      3,
    );
  }

  async detectFraud(
    userId: string,
    amount: number,
    timestamp: Date,
  ): Promise<boolean> {
    if (amount >= this.amountThreshold) {
      this.logger.warn(
        `High amount transaction detected: ${amount} for user ${userId}`,
        'FraudDetectionService',
      );
      return true;
    }

    const startTime = new Date(
      timestamp.getTime() - this.timeWindowMinutes * 60 * 1000,
    );
    const recentTransactions =
      await this.transactionRepository.findByUserIdAndTimeRange(
        userId,
        startTime,
        timestamp,
      );

    if (recentTransactions.length >= this.transactionCountThreshold) {
      const totalAmount = recentTransactions.reduce(
        (sum, tx) => sum + tx.amount,
        0,
      );

      this.logger.warn(
        `Multiple transactions detected: ${recentTransactions.length} transactions with total amount ${totalAmount} for user ${userId}`,
        'FraudDetectionService',
      );

      if (totalAmount >= this.amountThreshold) {
        return true;
      }
    }

    return false;
  }
}
