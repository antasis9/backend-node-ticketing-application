import { DomainEvent } from './domain.event';

export abstract class AggregateRoot {
  private readonly domainEvents: DomainEvent[] = [];

  public addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  pullDomainEvents(): DomainEvent[] {
    const events = [...this.domainEvents];
    this.domainEvents.length = 0;
    return events;
  }

  clearDomainEvents(): void {
    this.domainEvents.length = 0;
  }
}
