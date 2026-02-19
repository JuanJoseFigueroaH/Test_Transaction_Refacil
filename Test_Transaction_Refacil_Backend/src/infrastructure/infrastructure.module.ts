import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaService } from './persistence/prisma/prisma.service';
import { TransactionRepository } from './persistence/repositories/transaction.repository';
import { UserRepository } from './persistence/repositories/user.repository';
import { RedisCacheService } from './services/redis-cache.service';
import { FraudDetectionService } from './services/fraud-detection.service';
import { WinstonLoggerService } from '../shared/logger/winston-logger.service';
import { TRANSACTION_REPOSITORY } from '../domain/repositories/transaction.repository.interface';
import { USER_REPOSITORY } from '../domain/repositories/user.repository.interface';
import { CACHE_SERVICE } from '../application/services/cache.service.interface';
import { FRAUD_DETECTION_SERVICE } from '../application/services/fraud-detection.service.interface';
import { LOGGER_SERVICE } from '../shared/logger/logger.service.interface';

@Module({
  imports: [ConfigModule],
  providers: [
    PrismaService,
    {
      provide: TRANSACTION_REPOSITORY,
      useClass: TransactionRepository,
    },
    {
      provide: USER_REPOSITORY,
      useClass: UserRepository,
    },
    {
      provide: CACHE_SERVICE,
      useClass: RedisCacheService,
    },
    {
      provide: FRAUD_DETECTION_SERVICE,
      useClass: FraudDetectionService,
    },
    {
      provide: LOGGER_SERVICE,
      useClass: WinstonLoggerService,
    },
  ],
  exports: [
    TRANSACTION_REPOSITORY,
    USER_REPOSITORY,
    CACHE_SERVICE,
    FRAUD_DETECTION_SERVICE,
    LOGGER_SERVICE,
  ],
})
export class InfrastructureModule {}
