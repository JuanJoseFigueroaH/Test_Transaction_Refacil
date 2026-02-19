import { IsEnum, IsNotEmpty, IsNumber, IsPositive, IsString, IsDateString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionType } from '../../domain/value-objects/transaction-type.value-object';

export class CreateTransactionDto {
  @ApiPropertyOptional({ example: 'txn-123456', description: 'Optional - will be auto-generated if not provided' })
  @IsString()
  @IsOptional()
  transaction_id?: string;

  @ApiPropertyOptional({ example: 'user-uuid-123', description: 'Recipient user ID - required for deposits/transfers, not needed for withdrawals' })
  @IsString()
  @IsOptional()
  user_id?: string;

  @ApiProperty({ example: 100.50 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ enum: TransactionType, example: TransactionType.DEPOSIT })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiPropertyOptional({ example: '2024-01-01T10:00:00Z', description: 'Optional - will use current time if not provided' })
  @IsDateString()
  @IsOptional()
  timestamp?: string;
}
