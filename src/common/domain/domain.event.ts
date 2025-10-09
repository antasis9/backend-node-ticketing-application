export interface DomainEvent {
  get id(): string;
  get name(): string;
  get createdAt(): Date;
}
