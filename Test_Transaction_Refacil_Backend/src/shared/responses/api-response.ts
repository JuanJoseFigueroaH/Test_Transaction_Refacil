import { ApiProperty } from '@nestjs/swagger';

export class ApiResponse<T> {
  @ApiProperty()
  statusCode: number;

  @ApiProperty()
  message: string;

  @ApiProperty({ required: false })
  data?: T;

  constructor(statusCode: number, message: string, data?: T) {
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }

  static success<T>(data?: T, message: string = 'Success'): ApiResponse<T> {
    return new ApiResponse(200, message, data);
  }

  static created<T>(data?: T, message: string = 'Created'): ApiResponse<T> {
    return new ApiResponse(201, message, data);
  }

  static error(message: string, statusCode: number = 500): ApiResponse<null> {
    return new ApiResponse(statusCode, message, null);
  }
}
