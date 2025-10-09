import { Inject, Injectable } from '@nestjs/common';
import type { BookingRepositoryFactory } from 'src/booking/domain/booking.repository.factory';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { DomainEventPublisher } from 'src/common/domain/domain-event-publisher';
import { BookingNotFoundError } from '../domain/error/booking-not-found.error';
import { PaymentEntity } from '../domain/payment.entity';
import type { PaymentRepositoryFactory } from '../domain/payment.repository.factory';
import { PaymentProcessor } from '../domain/service/payment-processor';
import type { PaymentGateway } from './payment-gateway';

export class PayUseCaseIn {
  bookingId: string;

  constructor(bookingId: string) {
    this.bookingId = bookingId;
  }
}

export class PayUseCaseOut {
  paymentEntity: PaymentEntity;

  constructor(paymentEntity: PaymentEntity) {
    this.paymentEntity = paymentEntity;
  }
}

@Injectable()
export class PayUseCase {
  constructor(
    @Inject('DomainEventPublisher')
    private readonly domainEventPublisher: DomainEventPublisher,
    private readonly paymentCreator: PaymentProcessor,
    @Inject('PaymentGateway')
    private readonly paymentGateway: PaymentGateway,
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('BookingRepositoryFactory')
    private readonly bookingRepositoryFactory: BookingRepositoryFactory,
    @Inject('PaymentRepositoryFactory')
    private readonly paymentRepositoryFactory: PaymentRepositoryFactory,
  ) {}

  async execute(input: PayUseCaseIn): Promise<PayUseCaseOut> {
    const output = await this.unitOfWork.execute(async (transaction) => {
      const bookingRepository =
        this.bookingRepositoryFactory.create(transaction);
      const paymentRepository =
        this.paymentRepositoryFactory.create(transaction);

      const bookingEntity = await bookingRepository.findById(input.bookingId);
      if (!bookingEntity) {
        throw new BookingNotFoundError('Booking not found');
      }

      // assuming the payment gateway handles idempotency internally.
      // if there's a duplicate idempotencyId, it will return the same payment information.
      const paymentGatewayResponse = await this.paymentGateway.pay(
        // use booking id as idempotency key for simplicity.
        // in real world, it should be a separate idempotency key such as a nonce.
        bookingEntity.id,
        bookingEntity.price,
        'USD', // assuming USD for simplicity
      );

      const paymentEntity = this.paymentCreator.create(
        this.paymentGateway.paymentGatewayId,
        paymentGatewayResponse.paymentId,
        paymentGatewayResponse.amount,
        paymentGatewayResponse.currency,
        bookingEntity.id,
        paymentGatewayResponse.completedAt,
      );

      await paymentRepository.insert(paymentEntity);

      return new PayUseCaseOut(paymentEntity);
    });

    for (const event of output.paymentEntity.pullDomainEvents()) {
      await this.domainEventPublisher.publish(event);
    }

    return output;
  }
}
