import { Injectable, LoggerService } from '@nestjs/common';
import * as winston from 'winston';
import { ILoggerService } from './logger.service.interface';

const isProduction = process.env.NODE_ENV === 'production';

const productionFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

const developmentFormat = winston.format.combine(
  winston.format.timestamp({ format: 'HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf(({ timestamp, level, message, context, trace }) => {
    const ctx = context ? `[${context}]` : '';
    const stack = trace ? `\n${trace}` : '';
    return `${timestamp} ${level} ${ctx} ${message}${stack}`;
  }),
);

@Injectable()
export class WinstonLoggerService implements ILoggerService, LoggerService {
  private logger: winston.Logger;

  constructor() {
    const transports: winston.transport[] = [];

    if (isProduction) {
      transports.push(
        new winston.transports.File({
          filename: 'logs/error.log',
          level: 'error',
          format: productionFormat,
        }),
        new winston.transports.File({
          filename: 'logs/combined.log',
          format: productionFormat,
        }),
        new winston.transports.Console({
          format: productionFormat,
        }),
      );
    } else {
      transports.push(
        new winston.transports.Console({
          format: developmentFormat,
        }),
      );
    }

    this.logger = winston.createLogger({
      level: isProduction ? 'info' : 'debug',
      defaultMeta: {
        service: 'transaction-service',
        environment: process.env.NODE_ENV || 'development',
      },
      transports,
    });
  }

  log(message: string, context?: string): void {
    this.logger.info(message, { context });
  }

  error(message: string, trace?: string, context?: string): void {
    this.logger.error(message, { trace, context });
  }

  warn(message: string, context?: string): void {
    this.logger.warn(message, { context });
  }

  debug(message: string, context?: string): void {
    this.logger.debug(message, { context });
  }

  verbose(message: string, context?: string): void {
    this.logger.verbose(message, { context });
  }
}
