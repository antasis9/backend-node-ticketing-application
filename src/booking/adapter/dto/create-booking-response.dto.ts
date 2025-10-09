import { BookingEntity } from 'src/booking/domain/booking.entity';
import { BookingDto } from './booking.dto';

export class CreateBookingResponseDto extends BookingDto {
  static fromEntity(entity: BookingEntity): CreateBookingResponseDto {
    return BookingDto.fromEntity(entity);
  }
}
