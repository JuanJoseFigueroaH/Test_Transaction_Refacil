import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { GetUserBalanceHandler } from './get-user-balance.handler';
import { GetUserBalanceQuery } from '../get-user-balance.query';
import { USER_REPOSITORY } from '../../../domain/repositories/user.repository.interface';
import { CACHE_SERVICE } from '../../services/cache.service.interface';
import { LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';
import { User } from '../../../domain/entities/user.entity';

describe('GetUserBalanceHandler', () => {
  let handler: GetUserBalanceHandler;
  let userRepository: any;
  let cacheService: any;
  let logger: any;

  beforeEach(async () => {
    const mockUserRepository = {
      findById: jest.fn(),
    };

    const mockCacheService = {
      get: jest.fn(),
      set: jest.fn(),
    };

    const mockLogger = {
      log: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetUserBalanceHandler,
        {
          provide: USER_REPOSITORY,
          useValue: mockUserRepository,
        },
        {
          provide: CACHE_SERVICE,
          useValue: mockCacheService,
        },
        {
          provide: LOGGER_SERVICE,
          useValue: mockLogger,
        },
      ],
    }).compile();

    handler = module.get<GetUserBalanceHandler>(GetUserBalanceHandler);
    userRepository = module.get(USER_REPOSITORY);
    cacheService = module.get(CACHE_SERVICE);
    logger = module.get(LOGGER_SERVICE);
  });

  it('should be defined', () => {
    expect(handler).toBeDefined();
  });

  it('should return user balance from cache if available', async () => {
    const query = new GetUserBalanceQuery('user-1');
    const cachedUser = User.create('user-1', 'user@example.com', 'Test User', 1000);

    cacheService.get.mockResolvedValue(cachedUser);

    const result = await handler.execute(query);

    expect(result).toEqual(cachedUser);
    expect(cacheService.get).toHaveBeenCalledWith('balance:user:user-1');
    expect(userRepository.findById).not.toHaveBeenCalled();
  });

  it('should fetch user balance from repository and cache it', async () => {
    const query = new GetUserBalanceQuery('user-1');
    const user = User.create('user-1', 'user@example.com', 'Test User', 1000);

    cacheService.get.mockResolvedValue(null);
    userRepository.findById.mockResolvedValue(user);

    const result = await handler.execute(query);

    expect(result).toEqual(user);
    expect(userRepository.findById).toHaveBeenCalledWith('user-1');
    expect(cacheService.set).toHaveBeenCalledWith('balance:user:user-1', user, 60);
  });

  it('should throw NotFoundException when user not found', async () => {
    const query = new GetUserBalanceQuery('user-1');

    cacheService.get.mockResolvedValue(null);
    userRepository.findById.mockResolvedValue(null);

    await expect(handler.execute(query)).rejects.toThrow(NotFoundException);
  });
});
