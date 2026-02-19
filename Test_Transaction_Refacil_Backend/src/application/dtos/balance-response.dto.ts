import { ApiProperty } from '@nestjs/swagger';

export class BalanceResponseDto {
  @ApiProperty()
  userId: string;

  @ApiProperty()
  balance: number;
}
