import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, ConflictException } from '@nestjs/common';
import { RegisterUserCommand } from '../register-user.command';
import { IUserRepository, USER_REPOSITORY } from '@domain/repositories/user.repository.interface';
import { User } from '@domain/entities/user.entity';
import { ILoggerService, LOGGER_SERVICE } from '@shared/logger/logger.service.interface';
import * as bcrypt from 'bcrypt';

@CommandHandler(RegisterUserCommand)
export class RegisterUserHandler implements ICommandHandler<RegisterUserCommand> {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
  ) {}

  async execute(command: RegisterUserCommand): Promise<User> {
    this.logger.log(`Registering new user: ${command.email}`);

    const existingUser = await this.userRepository.findByEmail(command.email);
    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    const hashedPassword = await bcrypt.hash(command.password, 10);

    const user = await this.userRepository.createWithAuth(
      command.email,
      hashedPassword,
      command.name,
    );

    this.logger.log(`User registered successfully: ${user.id}`);

    return user;
  }
}
