import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Inject, NotFoundException } from '@nestjs/common';
import { GetUserBalanceQuery } from '../get-user-balance.query';
import { User } from '../../../domain/entities/user.entity';
import {
  IUserRepository,
  USER_REPOSITORY,
} from '../../../domain/repositories/user.repository.interface';
import { ICacheService, CACHE_SERVICE } from '../../services/cache.service.interface';
import { ILoggerService, LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';

@QueryHandler(GetUserBalanceQuery)
export class GetUserBalanceHandler
  implements IQueryHandler<GetUserBalanceQuery>
{
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    @Inject(CACHE_SERVICE)
    private readonly cacheService: ICacheService,
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
  ) {}

  async execute(query: GetUserBalanceQuery): Promise<User> {
    this.logger.log(
      `Fetching balance for user: ${query.userId}`,
      'GetUserBalanceHandler',
    );

    const cacheKey = `balance:user:${query.userId}`;
    const cached = await this.cacheService.get<User>(cacheKey);

    if (cached) {
      this.logger.log(
        `Returning cached balance for user: ${query.userId}`,
        'GetUserBalanceHandler',
      );
      return cached;
    }

    const user = await this.userRepository.findById(query.userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.cacheService.set(cacheKey, user, 60);

    return user;
  }
}
