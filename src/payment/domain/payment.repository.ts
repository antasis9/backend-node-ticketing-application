import { PaymentEntity } from './payment.entity';

export interface PaymentRepository {
  findById(id: string): Promise<PaymentEntity | null>;

  findByBookingId(bookingId: string): Promise<PaymentEntity | null>;

  insert(payment: PaymentEntity): Promise<PaymentEntity>;
}
