import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '../../domain/value-objects/transaction-type.value-object';

export class TransactionResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  transactionId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  amount: number;

  @ApiProperty({ enum: TransactionType })
  type: TransactionType;

  @ApiProperty()
  timestamp: Date;

  @ApiProperty()
  createdAt: Date;
}
