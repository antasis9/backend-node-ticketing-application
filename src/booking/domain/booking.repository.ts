import { BookingEntity } from './booking.entity';

export interface BookingRepository {
  findById(id: string): Promise<BookingEntity | null>;

  findByUserId(userId: string): Promise<BookingEntity[]>;

  findByIdempotencyId(idempotencyId: string): Promise<BookingEntity | null>;

  insert(bookingEntity: BookingEntity): Promise<BookingEntity>;

  update(bookingEntity: BookingEntity): Promise<BookingEntity>;
}
