import { PaymentEntity } from 'src/payment/domain/payment.entity';
import { PaymentDto } from './payment.dto';

export class PayResponseDto extends PaymentDto {
  static fromEntity(entity: PaymentEntity): PayResponseDto {
    return PaymentDto.fromEntity(entity);
  }
}
