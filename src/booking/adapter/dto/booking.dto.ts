import { BookingEntity } from 'src/booking/domain/booking.entity';

export enum BookingStatus {
  Pending = 'PENDING',
  Confirmed = 'CONFIRMED',
  Expired = 'EXPIRED',
  Cancelled = 'CANCELLED',
}

export class BookingDto {
  id: string;
  userId: string;
  status: BookingStatus;
  createdAt: Date;
  confirmedAt?: Date;
  expiredAt?: Date;
  cancelledAt?: Date;
  paymentId?: string;
  idempotencyId: string;

  items: {
    id: string;
    bookingId: string;
    theaterId: string;
    catalogId: string;
    quantity: number;
    price: number;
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
