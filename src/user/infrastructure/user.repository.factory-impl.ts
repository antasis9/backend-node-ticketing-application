import { PrismaTransactionContext } from 'src/common/infrastructure/prisma-unit-of-work';
import { UserRepositoryFactory } from '../domain/user.repository.factory';
import { UserRepository } from '../domain/user.repository';
import { UserRepositoryImpl } from './user.repository-impl';

export class UserRepositoryFactoryImpl implements UserRepositoryFactory {
  create(transactionContext: PrismaTransactionContext): UserRepository {
    return new UserRepositoryImpl(transactionContext.prismaTransaction);
  }
}
