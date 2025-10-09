import { Payment, Prisma } from '@prisma/client';
import { PrismaTransactionClient } from 'src/common/infrastructure/prisma-unit-of-work';
import { DuplicatedPaymentError } from '../domain/error/duplicated-payment.error';
import { PaymentEntity } from '../domain/payment.entity';
import { PaymentRepository } from '../domain/payment.repository';

export class PaymentRepositoryImpl implements PaymentRepository {
  constructor(private prisma: PrismaTransactionClient) {}

  async findById(id: string): Promise<PaymentEntity | null> {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
    });

    if (!payment) {
      return null;
    }

    return this.convertTo(payment);
  }

  async findByBookingId(bookingId: string): Promise<PaymentEntity | null> {
    const payment = await this.prisma.payment.findUnique({
      where: { bookingId },
    });

    if (!payment) {
      return null;
    }

    return this.convertTo(payment);
  }

  async insert(payment: PaymentEntity): Promise<PaymentEntity> {
    try {
      const createdPayment = await this.prisma.payment.create({
        data: {
          id: payment.id,
          bookingId: payment.bookingId,
          externalPaymentGatewayId: payment.externalPaymentGatewayId,
          externalPaymentId: payment.externalPaymentId,
          price: payment.price,
          currency: payment.currency,
          completedAt: payment.completedAt,
        },
      });

      return this.convertTo(createdPayment);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // P2002 is a unique constraint violation error code in Prisma
        if (error.code === 'P2002') {
          throw new DuplicatedPaymentError(
            'Payment with this externalPaymentId already exists.',
          );
        }
      }

      throw error;
    }
  }

  private convertTo(payment: Payment): PaymentEntity {
    return new PaymentEntity(
      payment.id,
      payment.externalPaymentGatewayId,
      payment.externalPaymentId,
      payment.price,
      payment.currency,
      payment.bookingId,
      payment.completedAt,
    );
  }
}
