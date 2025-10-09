import { PaymentEntity } from 'src/payment/domain/payment.entity';

export class PaymentDto {
  id: string;
  externalPaymentGatewayId: string;
  externalPaymentId: string;
  price: number;
  currency: string;
  bookingId: string;
  completedAt: Date;

  static fromEntity(entity: PaymentEntity): PaymentDto {
    const dto = new PaymentDto();

    dto.id = entity.id;
    dto.externalPaymentGatewayId = entity.externalPaymentGatewayId;
    dto.externalPaymentId = entity.externalPaymentId;
    dto.price = entity.price;
    dto.currency = entity.currency;
    dto.bookingId = entity.bookingId;
    dto.completedAt = entity.completedAt;

    return dto;
  }
}
