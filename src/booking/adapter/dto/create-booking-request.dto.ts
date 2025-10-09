import { IsInt, IsString, Min } from 'class-validator';

export class CreateBookingRequestDto {
  @IsString()
  userId: string;

  @IsString()
  idempotencyId: string;

  @IsString()
  theaterId: string;

  @IsString()
  catalogId: string;

  @IsInt()
  @Min(1)
  quantity: number;
}
