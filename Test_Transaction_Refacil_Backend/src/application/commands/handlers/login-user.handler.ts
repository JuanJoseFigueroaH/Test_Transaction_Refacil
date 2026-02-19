import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { LoginUserCommand } from '../login-user.command';
import { IUserRepository, USER_REPOSITORY } from '@domain/repositories/user.repository.interface';
import { ILoggerService, LOGGER_SERVICE } from '@shared/logger/logger.service.interface';
import { AuthResponseDto } from '@application/dtos/auth-response.dto';
import * as bcrypt from 'bcrypt';

@CommandHandler(LoginUserCommand)
export class LoginUserHandler implements ICommandHandler<LoginUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
    private readonly jwtService: JwtService,
  ) {}

  async execute(command: LoginUserCommand): Promise<AuthResponseDto> {
    this.logger.log(`Login attempt for: ${command.email}`);

    const user = await this.userRepository.findByEmail(command.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordHash = await this.userRepository.getPasswordHash(user.id);
    const isPasswordValid = await bcrypt.compare(command.password, passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id, email: user.email };
    const access_token = this.jwtService.sign(payload);

    this.logger.log(`User logged in successfully: ${user.id}`);

    return {
      access_token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        balance: user.balance,
      },
    };
  }
}
