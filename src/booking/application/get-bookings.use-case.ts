import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { BookingEntity } from '../domain/booking.entity';
import type { BookingRepositoryFactory } from '../domain/booking.repository.factory';

export class GetBookingsUseCaseIn {
  constructor(public readonly userId: string) {}
}

export class GetBookingsUseCaseOut {
  constructor(public readonly bookings: BookingEntity[]) {}
}

@Injectable()
export class GetBookingsUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('BookingRepositoryFactory')
    private readonly bookingRepositoryFactory: BookingRepositoryFactory,
  ) {}

  async execute(input: GetBookingsUseCaseIn): Promise<GetBookingsUseCaseOut> {
    return this.unitOfWork.execute(async (transaction) => {
      const bookingRepository =
        this.bookingRepositoryFactory.create(transaction);

      const bookingEntities = await bookingRepository.findByUserId(
        input.userId,
      );

      return new GetBookingsUseCaseOut(bookingEntities);
    });
  }
}
