import { AggregateRoot } from 'src/common/domain/aggregate-root';

export class PaymentEntity extends AggregateRoot {
  /**
   * Payment Id
   */
  private _id: string;

  /**
   * External Payment Gateway Id
   */
  private _externalPaymentGatewayId: string;

  /**
   * External Payment Id
   */
  private _externalPaymentId: string;

  /**
   * Payment price
   */
  private _price: number;

  /**
   * Payment currency
   */
  private _currency: string;

  /**
   * Booking Id
   */
  private _bookingId: string;

  /**
   * Payment completion date
   */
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
