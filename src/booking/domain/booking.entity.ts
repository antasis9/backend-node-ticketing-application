import { AggregateRoot } from 'src/common/domain/aggregate-root';
import { BookingItemEntity } from './booking-item.entity';
import { BookingIllegalStateError } from './error/booking-illegal-state.error';

export class BookingEntity extends AggregateRoot {
  /**
   * Booking Id
   */
  private _id: string;

  /**
   * User Id
   */
  private _userId: string;

  /**
   * Booking status
   */
  private _status: BookingStatus;

  /**
   * Booking creation date
   */
  private _createdAt: Date;

  /**
   * Booking confirmation date
   */
  private _confirmedAt: Date | null;

  /**
   * Booking expiration date
   */
  private _expiredAt: Date | null;

  /**
   * Booking cancellation date
   */
  private _cancelledAt: Date | null;

  /**
   * Payment Id
   */
  private _paymentId: string | null;

  /**
   * Idempotency Id
   */
  private _idempotencyId: string;

  /**
   * Booking items
   */
  private _items: BookingItemEntity[];

  /**
   * Version number
   *
   * optimistic lock
   * this version number is used to handle concurrent updates to the booking entity.
   * however, current implementation doesn't have a use case that updates booking entity concurrently,
   * so this is not used at the moment.
   */
  private _version: number;

  constructor(
    id: string,
    userId: string,
    status: BookingStatus,
    idempotencyId: string,
    createdAt: Date,
    version: number = 0,
  ) {
    super();

    this._id = id;
    this._userId = userId;
    this._status = status;
    this._idempotencyId = idempotencyId;
    this._createdAt = createdAt;
    this._confirmedAt = null;
    this._expiredAt = null;
    this._cancelledAt = null;
    this._paymentId = null;
    this._items = [];
    this._version = version;
  }

  get id(): string {
    return this._id;
  }

  get userId(): string {
    return this._userId;
  }

  get price(): number {
    return this._items.reduce((sum, item) => sum + item.price, 0);
  }

  get status(): BookingStatus {
    return this._status;
  }

  get createdAt(): Date | null {
    return this._createdAt;
  }

  get confirmedAt(): Date | null {
    return this._confirmedAt;
  }

  set confirmedAt(date: Date | null) {
    this._confirmedAt = date;
  }

  get expiredAt(): Date | null {
    return this._expiredAt;
  }

  set expiredAt(date: Date | null) {
    this._expiredAt = date;
  }

  get cancelledAt(): Date | null {
    return this._cancelledAt;
  }

  set cancelledAt(date: Date | null) {
    this._cancelledAt = date;
  }

  get paymentId(): string | null {
    return this._paymentId;
  }

  get idempotencyId(): string {
    return this._idempotencyId;
  }

  set idempotencyId(idempotencyId: string) {
    this._idempotencyId = idempotencyId;
  }

  get items(): BookingItemEntity[] {
    return this._items;
  }

  set items(items: BookingItemEntity[]) {
    this._items = items;
  }

  get version(): number {
    return this._version;
  }

  addItem(item: BookingItemEntity): void {
    this._items.push(item);
  }

  confirm(paymentId: string): void {
    if (this._status !== BookingStatus.Pending) {
      throw new BookingIllegalStateError(
        'Only pending bookings can be confirmed',
      );
    }

    this._paymentId = paymentId;
    this._status = BookingStatus.Confirmed;
    this._confirmedAt = new Date();
  }

  expire(): void {
    if (this._status !== BookingStatus.Pending) {
      throw new BookingIllegalStateError(
        'Only pending bookings can be expired',
      );
    }

    this._status = BookingStatus.Expired;
    this._expiredAt = new Date();
  }

  cancel(): void {
    if (
      this._status !== BookingStatus.Pending &&
      this._status !== BookingStatus.Confirmed
    ) {
      throw new BookingIllegalStateError(
        'Only pending or confirmed bookings can be cancelled',
      );
    }

    this._status = BookingStatus.Cancelled;
    this._cancelledAt = new Date();
  }
}
export enum BookingStatus {
  Pending = 'PENDING',
  Confirmed = 'CONFIRMED',
  Expired = 'EXPIRED',
  Cancelled = 'CANCELLED',
}
