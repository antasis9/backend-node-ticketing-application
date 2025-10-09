import { PaymentEntity } from 'src/payment/domain/payment.entity';

export class PaymentDto {
  /**
   * Payment Id
   */
  id: string;

  /**
   * External Payment Gateway Id
   */
  externalPaymentGatewayId: string;

  /**
   * External Payment Id
   */
  externalPaymentId: string;

  /**
   * Payment price
   */
  price: number;

  /**
   * Payment currency
   */
  currency: string;

  /**
   * Booking Id
   */
  bookingId: string;

  /**
   * Payment completion date
   */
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
