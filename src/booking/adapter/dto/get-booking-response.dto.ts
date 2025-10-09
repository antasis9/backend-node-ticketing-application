import { BookingEntity } from 'src/booking/domain/booking.entity';
import { BookingDto } from './booking.dto';

export class GetBookingResponseDto extends BookingDto {
  static fromEntity(entity: BookingEntity): GetBookingResponseDto {
    return BookingDto.fromEntity(entity);
  }
}
