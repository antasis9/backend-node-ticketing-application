import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { TheaterRepositoryFactory } from 'src/theater/domain/theater.repository.factory';
import type { BookingEntity } from '../domain/booking.entity';
import type { BookingRepositoryFactory } from '../domain/booking.repository.factory';
import { BookingNotFoundError } from './error/booking-not-found.error';

export class CancelBookingUseCaseIn {
  constructor(
    public readonly bookingId: string,
    public readonly userId: string,
  ) {}
}

export class CancelBookingUseCaseOut {
  constructor(public readonly booking: BookingEntity) {}
}

@Injectable()
export class CancelBookingUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('BookingRepositoryFactory')
    private readonly bookingRepositoryFactory: BookingRepositoryFactory,
    @Inject('TheaterRepositoryFactory')
    private readonly theaterRepositoryFactory: TheaterRepositoryFactory,
  ) {}

  async execute(
    input: CancelBookingUseCaseIn,
  ): Promise<CancelBookingUseCaseOut> {
    return this.unitOfWork.execute(async (transaction) => {
      const bookingRepository =
        this.bookingRepositoryFactory.create(transaction);
      const theaterRepository =
        this.theaterRepositoryFactory.create(transaction);

      const bookingEntity = await bookingRepository.findById(input.bookingId);

      if (bookingEntity === null) {
        throw new BookingNotFoundError('Booking not found');
      }

      // Verify the booking belongs to the user
      if (bookingEntity.userId !== input.userId) {
        throw new BookingNotFoundError('Booking not found');
      }

      // Cancel the booking (this will validate the state transition)
      bookingEntity.cancel();

      // Update the booking in the repository
      const updatedBookingEntity =
        await bookingRepository.update(bookingEntity);

      // Restore inventory for all booking items
      for (const bookingItem of bookingEntity.items) {
        await theaterRepository.increaseCatalogAvailableQuantity(
          bookingItem.theaterId,
          bookingItem.catalogId,
          bookingItem.quantity,
        );
      }

      return new CancelBookingUseCaseOut(updatedBookingEntity);
    });
  }
}
