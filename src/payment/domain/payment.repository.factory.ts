import { TransactionContext } from 'src/common/application/unit-of-work';
import { PaymentRepository } from './payment.repository';

export interface PaymentRepositoryFactory {
  create(transactionContext: TransactionContext): PaymentRepository;
}
