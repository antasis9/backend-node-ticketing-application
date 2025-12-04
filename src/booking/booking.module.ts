import { forwardRef, Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PaymentModule } from 'src/payment/payment.module';
import { TheaterModule } from 'src/theater/theater.module';
import { BookingController } from './adapter/booking.controller';
import { CancelBookingUseCase } from './application/cancel-booking.use-case';
import { PaymentCreatedEventHandler } from './application/event/payment-created.event-handler';
import { GetBookingUseCase } from './application/get-booking.use-case';
import { GetBookingsUseCase } from './application/get-bookings.use-case';
import { PostBookingUseCase } from './application/post-booking.use-case';
import { BookingCreator } from './domain/service/booking-creator';
import { BookingRepositoryFactoryImpl } from './infrastructure/booking.repository.factory-impl';

@Module({
  imports: [
    TheaterModule,
    forwardRef(() => PaymentModule),
    EventEmitterModule.forRoot(),
  ],
  controllers: [BookingController],
  providers: [
    GetBookingUseCase,
    GetBookingsUseCase,
    PostBookingUseCase,
    CancelBookingUseCase,
    BookingCreator,
    PaymentCreatedEventHandler,
    {
      provide: 'BookingRepositoryFactory',
      useClass: BookingRepositoryFactoryImpl,
    },
  ],
  exports: ['BookingRepositoryFactory'],
})
export class BookingModule {}
