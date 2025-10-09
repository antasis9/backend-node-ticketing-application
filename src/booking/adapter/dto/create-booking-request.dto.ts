import { IsInt, IsString, Min } from 'class-validator';

export class CreateBookingRequestDto {
  /**
   * User Id
   */
  @IsString()
  userId: string;

  /**
   * Idempotency Id
   */
  @IsString()
  idempotencyId: string;

  /**
   * Theater Id
   */
  @IsString()
  theaterId: string;

  /**
   * Catalog Id
   */
  @IsString()
  catalogId: string;

  /**
   * Quantity
   */
  @IsInt()
  @Min(1)
  quantity: number;
}
