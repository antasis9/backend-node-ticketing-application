import { Inject, Injectable } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { PaymentEntity } from '../domain/payment.entity';
import { PaymentNotFoundError } from './error/payment-not-found.error';
import type { PaymentRepositoryFactory } from '../domain/payment.repository.factory';

export class GetPaymentUseCaseIn {
  constructor(public readonly bookingId: string) {}
}

export class GetPaymentUseCaseOut {
  constructor(public readonly payment: PaymentEntity) {}
}

@Injectable()
export class GetPaymentUseCase {
  constructor(
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    @Inject('PaymentRepositoryFactory')
    private readonly paymentRepositoryFactory: PaymentRepositoryFactory,
  ) {}

  async execute(input: GetPaymentUseCaseIn): Promise<GetPaymentUseCaseOut> {
    return this.unitOfWork.execute(async (transaction) => {
      const paymentRepository =
        this.paymentRepositoryFactory.create(transaction);

      const paymentEntity = await paymentRepository.findByBookingId(
        input.bookingId,
      );

      if (paymentEntity === null) {
        throw new PaymentNotFoundError('Payment not found');
      }

      return new GetPaymentUseCaseOut(paymentEntity);
    });
  }
}
