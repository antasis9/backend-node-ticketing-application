import { TransactionContext } from 'src/common/application/unit-of-work';
import { TheaterRepository } from './theater.repository';

export interface TheaterRepositoryFactory {
  create(transactionContext: TransactionContext): TheaterRepository;
}
