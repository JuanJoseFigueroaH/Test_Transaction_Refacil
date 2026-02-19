import { Controller, Post, Get, Body, Param, HttpCode, HttpStatus, UseGuards, ForbiddenException, BadRequestException } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiTags, ApiOperation, ApiResponse as SwaggerResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CreateTransactionDto } from '../../application/dtos/create-transaction.dto';
import { TransactionResponseDto } from '../../application/dtos/transaction-response.dto';
import { BalanceResponseDto } from '../../application/dtos/balance-response.dto';
import { CreateTransactionCommand } from '../../application/commands/create-transaction.command';
import { GetTransactionsByUserQuery } from '../../application/queries/get-transactions-by-user.query';
import { GetUserBalanceQuery } from '../../application/queries/get-user-balance.query';
import { ApiResponse } from '../../shared/responses/api-response';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { CurrentUser } from '../decorators/current-user.decorator';
import { v4 as uuidv4 } from 'uuid';
import { TransactionType } from '../../domain/value-objects/transaction-type.value-object';

@ApiTags('transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new transaction (deposit, transfer, or withdrawal)' })
  @SwaggerResponse({ status: 201, description: 'Transaction created successfully', type: TransactionResponseDto })
  @SwaggerResponse({ status: 400, description: 'Bad request' })
  @SwaggerResponse({ status: 401, description: 'Unauthorized' })
  @SwaggerResponse({ status: 409, description: 'Transaction ID already exists' })
  async createTransaction(
    @Body() dto: CreateTransactionDto,
    @CurrentUser() currentUser: any,
  ): Promise<ApiResponse<TransactionResponseDto>> {
    const timestamp = dto.timestamp ? new Date(dto.timestamp) : new Date();
    const currentUserId = currentUser.userId;
    const transactionId = dto.transaction_id || `txn-${uuidv4()}`;

    // Handle based on transaction type from frontend
    if (dto.type === TransactionType.TRANSFER) {
      // Transfer: current user sends money to another user
      if (!dto.user_id) {
        throw new BadRequestException('Recipient user_id is required for transfers');
      }

      if (dto.user_id === currentUserId) {
        throw new BadRequestException('Cannot transfer to yourself. Use deposit instead.');
      }

      // 1. Withdraw from current user (sender)
      const withdrawCommand = new CreateTransactionCommand(
        transactionId,
        currentUserId,
        dto.amount,
        TransactionType.WITHDRAW,
        timestamp,
      );
      await this.commandBus.execute(withdrawCommand);

      // 2. Deposit to recipient
      const depositTxId = `txn-${uuidv4()}`;
      const depositCommand = new CreateTransactionCommand(
        depositTxId,
        dto.user_id,
        dto.amount,
        TransactionType.DEPOSIT,
        timestamp,
      );
      const recipientTransaction = await this.commandBus.execute(depositCommand);

      const response: TransactionResponseDto = {
        id: recipientTransaction.id,
        transactionId: transactionId,
        userId: currentUserId,
        amount: dto.amount,
        type: TransactionType.WITHDRAW,
        timestamp: recipientTransaction.timestamp,
        createdAt: recipientTransaction.createdAt,
      };

      return ApiResponse.created(response, `Transfer of $${dto.amount} completed successfully`);

    } else if (dto.type === TransactionType.DEPOSIT) {
      // Deposit: add money to my own account
      const command = new CreateTransactionCommand(
        transactionId,
        currentUserId,
        dto.amount,
        TransactionType.DEPOSIT,
        timestamp,
      );

      const transaction = await this.commandBus.execute(command);

      const response: TransactionResponseDto = {
        id: transaction.id,
        transactionId: transaction.transactionId,
        userId: transaction.userId,
        amount: transaction.amount,
        type: transaction.type,
        timestamp: transaction.timestamp,
        createdAt: transaction.createdAt,
      };

      return ApiResponse.created(response, `Deposit of $${dto.amount} completed successfully`);

    } else {
      // Withdrawal: current user withdraws from their own account
      const command = new CreateTransactionCommand(
        transactionId,
        currentUserId,
        dto.amount,
        TransactionType.WITHDRAW,
        timestamp,
      );

      const transaction = await this.commandBus.execute(command);

      const response: TransactionResponseDto = {
        id: transaction.id,
        transactionId: transaction.transactionId,
        userId: transaction.userId,
        amount: transaction.amount,
        type: transaction.type,
        timestamp: transaction.timestamp,
        createdAt: transaction.createdAt,
      };

      return ApiResponse.created(response, 'Withdrawal completed successfully');
    }
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get transaction history by user ID' })
  @SwaggerResponse({ status: 200, description: 'Transactions retrieved successfully', type: [TransactionResponseDto] })
  @SwaggerResponse({ status: 401, description: 'Unauthorized' })
  async getTransactionsByUser(
    @Param('userId') userId: string,
    @CurrentUser() user: any,
  ): Promise<ApiResponse<TransactionResponseDto[]>> {
    if (user.userId !== userId) {
      throw new ForbiddenException('Cannot access other user transactions');
    }

    const query = new GetTransactionsByUserQuery(userId);
    const transactions = await this.queryBus.execute(query);

    const response: TransactionResponseDto[] = transactions.map((tx) => ({
      id: tx.id,
      transactionId: tx.transactionId,
      userId: tx.userId,
      amount: tx.amount,
      type: tx.type,
      timestamp: tx.timestamp,
      createdAt: tx.createdAt,
    }));

    return ApiResponse.success(response, 'Transactions retrieved successfully');
  }

  @Get('balance/:userId')
  @ApiOperation({ summary: 'Get current balance by user ID' })
  @SwaggerResponse({ status: 200, description: 'Balance retrieved successfully', type: BalanceResponseDto })
  @SwaggerResponse({ status: 401, description: 'Unauthorized' })
  @SwaggerResponse({ status: 404, description: 'User not found' })
  async getUserBalance(
    @Param('userId') userId: string,
    @CurrentUser() currentUser: any,
  ): Promise<ApiResponse<BalanceResponseDto>> {
    if (currentUser.userId !== userId) {
      throw new ForbiddenException('Cannot access other user balance');
    }

    const query = new GetUserBalanceQuery(userId);
    const user = await this.queryBus.execute(query);

    const response: BalanceResponseDto = {
      userId: user.id,
      balance: user.balance,
    };

    return ApiResponse.success(response, 'Balance retrieved successfully');
  }

  @Get('me/balance')
  @ApiOperation({ summary: 'Get current user balance' })
  @SwaggerResponse({ status: 200, description: 'Balance retrieved successfully', type: BalanceResponseDto })
  @SwaggerResponse({ status: 401, description: 'Unauthorized' })
  async getMyBalance(
    @CurrentUser() currentUser: any,
  ): Promise<ApiResponse<BalanceResponseDto>> {
    const query = new GetUserBalanceQuery(currentUser.userId);
    const user = await this.queryBus.execute(query);

    const response: BalanceResponseDto = {
      userId: user.id,
      balance: user.balance,
    };

    return ApiResponse.success(response, 'Balance retrieved successfully');
  }

  @Get('me/transactions')
  @ApiOperation({ summary: 'Get current user transactions' })
  @SwaggerResponse({ status: 200, description: 'Transactions retrieved successfully', type: [TransactionResponseDto] })
  @SwaggerResponse({ status: 401, description: 'Unauthorized' })
  async getMyTransactions(
    @CurrentUser() currentUser: any,
  ): Promise<ApiResponse<TransactionResponseDto[]>> {
    const query = new GetTransactionsByUserQuery(currentUser.userId);
    const transactions = await this.queryBus.execute(query);

    const response: TransactionResponseDto[] = transactions.map((tx) => ({
      id: tx.id,
      transactionId: tx.transactionId,
      userId: tx.userId,
      amount: tx.amount,
      type: tx.type,
      timestamp: tx.timestamp,
      createdAt: tx.createdAt,
    }));

    return ApiResponse.success(response, 'Transactions retrieved successfully');
  }
}
