import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { BookingEntity } from '../domain/booking.entity';
import { BookingNotFoundError } from './error/booking-not-found.error';
import type { BookingRepositoryFactory } from '../domain/booking.repository.factory';

export class GetBookingUseCaseIn {
  constructor(public readonly idempotencyId: string) {}
}

export class GetBookingUseCaseOut {
  constructor(public readonly booking: BookingEntity) {}
}

@Injectable()
export class GetBookingUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('BookingRepositoryFactory')
    private readonly bookingRepositoryFactory: BookingRepositoryFactory,
  ) {}

  async execute(input: GetBookingUseCaseIn): Promise<GetBookingUseCaseOut> {
    return this.unitOfWork.execute(async (transaction) => {
      const bookingRepository =
        this.bookingRepositoryFactory.create(transaction);

      const bookingEntity = await bookingRepository.findByIdempotencyId(
        input.idempotencyId,
      );

      if (bookingEntity === null) {
        throw new BookingNotFoundError('Booking not found');
      }

      return new GetBookingUseCaseOut(bookingEntity);
    });
  }
}
