import type { IdGenerator } from 'src/common/domain/id-generator';
import { PaymentEntity } from '../payment.entity';
import { PaymentCreatedEvent } from '../event/payment-created.event';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class PaymentProcessor {
  constructor(
    @Inject('IdGenerator')
    private idGenerator: IdGenerator,
  ) {}

  create(
    externalPaymentGatewayId: string,
    externalPaymentId: string,
    price: number,
    currency: string,
    bookingId: string,
    completedAt: Date,
  ): PaymentEntity {
    const paymentEntity = new PaymentEntity(
      this.idGenerator.generate(),
      externalPaymentGatewayId,
      externalPaymentId,
      price,
      currency,
      bookingId,
      completedAt,
    );

    paymentEntity.addDomainEvent(new PaymentCreatedEvent(paymentEntity.id));

    return paymentEntity;
  }
}
