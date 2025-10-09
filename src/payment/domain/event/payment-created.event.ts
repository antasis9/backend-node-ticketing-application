import { DomainEvent } from 'src/common/domain/domain.event';

export class PaymentCreatedEvent implements DomainEvent {
  public static readonly name = 'payment.created';

  private readonly _id: string;
  private readonly _createdAt: Date;

  constructor(id: string) {
    this._id = id;
    this._createdAt = new Date();
  }

  get name(): string {
    return PaymentCreatedEvent.name;
  }

  get id(): string {
    return this._id;
  }

  get createdAt(): Date {
    return this._createdAt;
  }
}
