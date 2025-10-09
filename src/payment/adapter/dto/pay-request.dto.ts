import { IsString } from 'class-validator';

export class PayRequestDto {
  @IsString()
  bookingId: string;
}
