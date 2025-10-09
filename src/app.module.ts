import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { BookingModule } from './booking/booking.module';
import { CommonModule } from './common/common.module';
import { MockDatabaseInitializer } from './mock-database-initializer';
import { PaymentModule } from './payment/payment.module';
import { TheaterModule } from './theater/theater.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    CommonModule,
    UserModule,
    TheaterModule,
    BookingModule,
    PaymentModule,
    EventEmitterModule.forRoot(),
  ],
  providers: [MockDatabaseInitializer],
})
export class AppModule {}
