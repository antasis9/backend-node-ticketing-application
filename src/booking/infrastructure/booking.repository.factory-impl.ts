import { PrismaTransactionContext } from 'src/common/infrastructure/prisma-unit-of-work';
import { BookingRepository } from '../domain/booking.repository';
import { BookingRepositoryFactory } from '../domain/booking.repository.factory';
import { BookingRepositoryImpl } from './booking.repository-impl';

export class BookingRepositoryFactoryImpl implements BookingRepositoryFactory {
  create(transactionContext: PrismaTransactionContext): BookingRepository {
    return new BookingRepositoryImpl(transactionContext.prismaTransaction);
  }
}
