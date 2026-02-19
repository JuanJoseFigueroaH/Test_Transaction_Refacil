import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { Inject } from '@nestjs/common';
import { TransactionCreatedEvent } from '../../../domain/events/transaction-created.event';
import { ILoggerService, LOGGER_SERVICE } from '../../../shared/logger/logger.service.interface';

@EventsHandler(TransactionCreatedEvent)
export class TransactionCreatedHandler implements IEventHandler<TransactionCreatedEvent> {
  constructor(
    @Inject(LOGGER_SERVICE)
    private readonly logger: ILoggerService,
  ) {}

  handle(event: TransactionCreatedEvent) {
    this.logger.log(
      `[Event] Transaction created: ${event.transactionId} for user ${event.userId}, amount: ${event.amount}, type: ${event.type}`,
      'TransactionCreatedHandler',
    );
  }
}
