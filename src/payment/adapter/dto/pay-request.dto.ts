import { IsString } from 'class-validator';

export class PayRequestDto {
  /**
   * Booking Id
   */
  @IsString()
  bookingId: string;
}
