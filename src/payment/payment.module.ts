import { forwardRef, Module } from '@nestjs/common';
import { BookingModule } from 'src/booking/booking.module';
import { PaymentController } from './adapter/payment.controller';
import { GetPaymentUseCase } from './application/get-payment-use-case';
import { PayUseCase } from './application/pay-use-case';
import { PaymentProcessor } from './domain/service/payment-processor';
import { PaymentGatewayImpl } from './infrastructure/payment-gateway-impl';
import { PaymentRepositoryFactoryImpl } from './infrastructure/payment.repository.factory-impl';

@Module({
  imports: [forwardRef(() => BookingModule)],
  controllers: [PaymentController],
  providers: [
    GetPaymentUseCase,
    PayUseCase,
    PaymentProcessor,
    {
      provide: 'PaymentGateway',
      useClass: PaymentGatewayImpl,
    },
    {
      provide: 'PaymentRepositoryFactory',
      useClass: PaymentRepositoryFactoryImpl,
    },
  ],
  exports: ['PaymentRepositoryFactory'],
})
export class PaymentModule {}
