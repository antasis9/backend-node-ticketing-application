import { PrismaTransactionContext } from 'src/common/infrastructure/prisma-unit-of-work';
import { TheaterRepository } from '../domain/theater.repository';
import { TheaterRepositoryFactory } from '../domain/theater.repository.factory';
import { TheaterRepositoryImpl } from './theater.repository-impl';

export class TheaterRepositoryFactoryImpl implements TheaterRepositoryFactory {
  create(transactionContext: PrismaTransactionContext): TheaterRepository {
    return new TheaterRepositoryImpl(transactionContext.prismaTransaction);
  }
}
