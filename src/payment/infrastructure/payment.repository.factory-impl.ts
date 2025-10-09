import { PrismaTransactionContext } from 'src/common/infrastructure/prisma-unit-of-work';
import { PaymentRepository } from '../domain/payment.repository';
import { PaymentRepositoryFactory } from '../domain/payment.repository.factory';
import { PaymentRepositoryImpl } from './payment.repository-impl';

export class PaymentRepositoryFactoryImpl implements PaymentRepositoryFactory {
  create(transactionContext: PrismaTransactionContext): PaymentRepository {
    return new PaymentRepositoryImpl(transactionContext.prismaTransaction);
  }
}
