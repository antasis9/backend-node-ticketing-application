import { Injectable } from '@nestjs/common';
import * as crypto from 'crypto';
import { PaymentGateway } from '../application/payment-gateway';

// TODO: implement a real payment gateway integration
@Injectable()
export class PaymentGatewayImpl implements PaymentGateway {
  get paymentGatewayId(): string {
    return 'fake-payment-gateway-id';
  }

  pay(
    idempotencyId: string,
    amount: number,
    currency: string,
  ): Promise<{
    paymentId: string;
    amount: number;
    currency: string;
    completedAt: Date;
  }> {
    return Promise.resolve({
      paymentId: this.generatePaymentId(idempotencyId),
      amount,
      currency,
      completedAt: new Date(),
    });
  }

  // for simplicity, use a hash of idempotencyId as paymentId
  private generatePaymentId(idempotencyId: string): string {
    return crypto.createHash('sha256').update(idempotencyId).digest('hex');
  }
}
