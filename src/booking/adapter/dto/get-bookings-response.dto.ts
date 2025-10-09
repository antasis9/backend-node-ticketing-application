import { BookingEntity } from 'src/booking/domain/booking.entity';
import { BookingDto } from './booking.dto';

export class GetBookingsResponseDto {
  items: BookingDto[];

  static fromEntity(bookingEntities: BookingEntity[]): GetBookingsResponseDto {
    return {
      items: bookingEntities.map((bookingEntity) =>
        BookingDto.fromEntity(bookingEntity),
      ),
    };
  }
}
