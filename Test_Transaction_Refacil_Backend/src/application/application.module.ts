import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CreateTransactionHandler } from './commands/handlers/create-transaction.handler';
import { RegisterUserHandler } from './commands/handlers/register-user.handler';
import { LoginUserHandler } from './commands/handlers/login-user.handler';
import { GetTransactionsByUserHandler } from './queries/handlers/get-transactions-by-user.handler';
import { GetUserBalanceHandler } from './queries/handlers/get-user-balance.handler';
import { TransactionCreatedHandler } from './events/handlers/transaction-created.handler';
import { InfrastructureModule } from '../infrastructure/infrastructure.module';

const CommandHandlers = [
  CreateTransactionHandler,
  RegisterUserHandler,
  LoginUserHandler,
];
const QueryHandlers = [GetTransactionsByUserHandler, GetUserBalanceHandler];
const EventHandlers = [TransactionCreatedHandler];

@Module({
  imports: [
    CqrsModule,
    InfrastructureModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET environment variable is required');
        }
        return {
          secret,
          signOptions: {
            expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
          },
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [...CommandHandlers, ...QueryHandlers, ...EventHandlers],
  exports: [...CommandHandlers, ...QueryHandlers],
})
export class ApplicationModule {}
