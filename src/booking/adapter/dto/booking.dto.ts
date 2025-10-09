import { BookingEntity } from 'src/booking/domain/booking.entity';

export enum BookingStatus {
  Pending = 'PENDING',
  Confirmed = 'CONFIRMED',
  Expired = 'EXPIRED',
  Cancelled = 'CANCELLED',
}

export class BookingDto {
  /**
   * Booking Id
   */
  id: string;

  /**
   * User Id
   */
  userId: string;

  /**
   * Booking status
   */
  status: BookingStatus;

  /**
   * Booking creation date
   */
  createdAt: Date;

  /**
   * Booking confirmation date
   */
  confirmedAt?: Date;

  /**
   * Booking expiration date
   */
  expiredAt?: Date;

  /**
   * Booking cancellation date
   */
  cancelledAt?: Date;

  /**
   * Payment Id
   */
  paymentId?: string;

  /**
   * Idempotency Id
   */
  idempotencyId: string;

  items: {
    /**
     * Booking Item Id
     */
    id: string;

    /**
     * Booking Id
     */
    bookingId: string;

    /**
     * Theater Id
     */
    theaterId: string;

    /**
     * Catalog Id
     */
    catalogId: string;

    /**
     * Quantity
     */
    quantity: number;

    /**
     * Price
     */
    price: number;

    /**
     * Created At
     */
    createdAt: Date;
  }[];

  version: number;

  static fromEntity(entity: BookingEntity): BookingDto {
    const bookingDto = new BookingDto();

    bookingDto.id = entity.id;
    bookingDto.userId = entity.userId;
    bookingDto.status = entity.status;

    if (entity.createdAt !== null) {
      bookingDto.createdAt = entity.createdAt;
    }

    if (entity.confirmedAt !== null) {
      bookingDto.confirmedAt = entity.confirmedAt;
    }

    if (entity.expiredAt !== null) {
      bookingDto.expiredAt = entity.expiredAt;
    }

    if (entity.cancelledAt !== null) {
      bookingDto.cancelledAt = entity.cancelledAt;
    }

    if (entity.paymentId !== null) {
      bookingDto.paymentId = entity.paymentId;
    }

    bookingDto.items = entity.items.map((item) => ({
      id: item.id,
      bookingId: item.bookingId,
      theaterId: item.theaterId,
      catalogId: item.catalogId,
      quantity: item.quantity,
      price: item.price,
      createdAt: item.createdAt,
    }));

    bookingDto.version = entity.version;

    return bookingDto;
  }
}
