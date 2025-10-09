import { Inject, Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { BookingRepositoryFactory } from 'src/booking/domain/booking.repository.factory';
import { BookingConcurrencyError } from 'src/booking/domain/error/booking-concurrency.error';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import { PaymentCreatedEvent } from 'src/payment/domain/event/payment-created.event';
import type { PaymentRepositoryFactory } from 'src/payment/domain/payment.repository.factory';

@Injectable()
export class PaymentCreatedEventHandler {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('BookingRepositoryFactory')
    private readonly bookingRepositoryFactory: BookingRepositoryFactory,
    @Inject('PaymentRepositoryFactory')
    private readonly paymentRepositoryFactory: PaymentRepositoryFactory,
  ) {}

  @OnEvent(PaymentCreatedEvent.name)
  async handle(event: PaymentCreatedEvent) {
    Logger.log('PaymentCreatedEventHandler.execute');
    await this.unitOfWork.execute(async (transaction) => {
      let attempt = 0;

      // TODO:
      // In case of a BookingConcurrencyError, we retry the operation up to 3 times.
      // After 3 attempts, we give up and log the error.
      // in real world application, we might want to send this to a dead letter queue for further investigation.
      while (attempt < 3) {
        try {
          const bookingRepository =
            this.bookingRepositoryFactory.create(transaction);
          const paymentRepository =
            this.paymentRepositoryFactory.create(transaction);

          const paymentEntity = await paymentRepository.findById(event.id);
          if (!paymentEntity) {
            Logger.log('Payment entity not found for id:', event.id);
            return;
          }

          const bookingEntity = await bookingRepository.findById(
            paymentEntity.bookingId,
          );
          if (!bookingEntity) {
            Logger.log(
              'Booking entity not found for id:',
              paymentEntity.bookingId,
            );

            return;
          }

          bookingEntity.confirm(paymentEntity.id);

          await bookingRepository.update(bookingEntity);

          return;
        } catch (error) {
          if (error instanceof BookingConcurrencyError) {
            Logger.warn(
              'Booking concurrency error occurred, retrying might help. attempt: ' +
                attempt,
            );
            attempt++;
            continue;
          }

          Logger.error('Error handling PaymentCreatedEvent', error);
          throw error;
        }
      }
    });
  }
}
