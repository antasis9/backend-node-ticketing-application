import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DomainEventPublisher } from '../domain/domain-event-publisher';
import { DomainEvent } from '../domain/domain.event';

@Injectable()
export class DomainEventPublisherImpl implements DomainEventPublisher {
  constructor(private eventEmitter: EventEmitter2) {}

  // TODO
  // Currently, memory event bus is used, so if the process crashes after committing transaction
  // and before handling the event, the event will be lost.
  // In real world, use persistent event bus such as Kafka or RabbitMQ to avoid losing events.
  async publish(event: DomainEvent) {
    await this.eventEmitter.emitAsync(event.name, event);
  }
}
