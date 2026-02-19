import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TransactionController } from './controllers/transaction.controller';
import { AuthController } from './controllers/auth.controller';
import { UserController } from './controllers/user.controller';
import { ApplicationModule } from '../application/application.module';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';

@Module({
  imports: [CqrsModule, ApplicationModule, InfrastructureModule],
  controllers: [TransactionController, AuthController, UserController],
})
export class ApiModule {}
