import { AggregateRoot } from 'src/common/domain/aggregate-root';

export class PaymentEntity extends AggregateRoot {
  private _id: string;
  private _externalPaymentGatewayId: string;
  private _externalPaymentId: string;
  private _price: number;
  private _currency: string;
  private _bookingId: string;
  private _completedAt: Date;

  constructor(
    id: string,
    externalPaymentGatewayId: string,
    externalPaymentId: string,
    price: number,
    currency: string,
    bookingId: string,
    completedAt: Date,
  ) {
    super();
    this._id = id;
    this._externalPaymentGatewayId = externalPaymentGatewayId;
    this._externalPaymentId = externalPaymentId;
    this._currency = currency;
    this._price = price;
    this._bookingId = bookingId;
    this._completedAt = completedAt;
  }

  get id(): string {
    return this._id;
  }

  get externalPaymentGatewayId(): string {
    return this._externalPaymentGatewayId;
  }

  get externalPaymentId(): string {
    return this._externalPaymentId;
  }

  get price(): number {
    return this._price;
  }

  get currency(): string {
    return this._currency;
  }

  get bookingId(): string {
    return this._bookingId;
  }

  get completedAt(): Date {
    return this._completedAt;
  }
}
