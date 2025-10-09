import { TransactionContext } from 'src/common/application/unit-of-work';
import { BookingRepository } from './booking.repository';

export interface BookingRepositoryFactory {
  create(transactionContext: TransactionContext): BookingRepository;
}
