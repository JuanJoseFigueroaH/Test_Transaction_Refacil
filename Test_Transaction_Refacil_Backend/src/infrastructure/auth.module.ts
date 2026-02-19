import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { JwtStrategy } from './auth/jwt.strategy';
import { RegisterUserHandler } from '@application/commands/handlers/register-user.handler';
import { LoginUserHandler } from '@application/commands/handlers/login-user.handler';
import { InfrastructureModule } from './infrastructure.module';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET') || 'your-secret-key-change-in-production',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '7d',
        },
      }),
      inject: [ConfigService],
    }),
    CqrsModule,
    InfrastructureModule,
  ],
  providers: [
    JwtStrategy,
    RegisterUserHandler,
    LoginUserHandler,
  ],
  exports: [JwtStrategy, PassportModule, JwtModule],
})
export class AuthModule {}
