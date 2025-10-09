import { Global, Module } from '@nestjs/common';
import { DomainEventPublisherImpl } from './infrastructure/domain-event-publisher-impl';
import { IdGeneratorImpl } from './infrastructure/id-generator-impl';
import { PrismaService } from './infrastructure/prisma-service';
import { PrismaUnitOfWork } from './infrastructure/prisma-unit-of-work';

@Global()
@Module({
  providers: [
    {
      provide: 'IdGenerator',
      useClass: IdGeneratorImpl,
    },
    {
      provide: 'DomainEventPublisher',
      useClass: DomainEventPublisherImpl,
    },
    {
      provide: 'UnitOfWork',
      useClass: PrismaUnitOfWork,
    },
    PrismaService,
  ],
  exports: ['IdGenerator', 'DomainEventPublisher', 'UnitOfWork'],
})
export class CommonModule {}
