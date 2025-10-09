import { Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { DefaultArgs } from 'generated/prisma/runtime/library';
import { TransactionContext, UnitOfWork } from '../application/unit-of-work';
import { PrismaService } from './prisma-service';

export type PrismaTransactionClient = Omit<
  PrismaClient<Prisma.PrismaClientOptions, never, DefaultArgs>,
  '$connect' | '$disconnect' | '$on' | '$transaction' | '$extends'
>;

@Injectable()
export class PrismaUnitOfWork implements UnitOfWork {
  constructor(private readonly prisma: PrismaService) {}

  async execute<T>(
    work: (transaction: TransactionContext) => Promise<T>,
  ): Promise<T> {
    return this.prisma.$transaction(async (prismaTransaction) => {
      // Create a transaction context with transactional repositories
      const context = new PrismaTransactionContext(prismaTransaction);

      // Execute the work within the transaction
      return await work(context);
    });
  }
}

/**
 * Transaction context that provides Prisma-backed repositories
 * using the same transaction client
 */
export class PrismaTransactionContext implements TransactionContext {
  constructor(public readonly prismaTransaction: PrismaTransactionClient) {}
}
