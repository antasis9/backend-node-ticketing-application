import { TransactionContext } from 'src/common/application/unit-of-work';
import { UserRepository } from './user.repository';

export interface UserRepositoryFactory {
  create(transactionContext: TransactionContext): UserRepository;
}
