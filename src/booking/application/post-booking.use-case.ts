import { Inject } from '@nestjs/common';
import type { UnitOfWork } from 'src/common/application/unit-of-work';
import type { DomainEventPublisher } from 'src/common/domain/domain-event-publisher';
import { CatalogEntity } from 'src/theater/domain/catalog.entity';
import { TheaterEntity } from 'src/theater/domain/theater.entity';
import { TheaterRepository } from 'src/theater/domain/theater.repository';
import type { TheaterRepositoryFactory } from 'src/theater/domain/theater.repository.factory';
import { BookingEntity } from '../domain/booking.entity';
import type { BookingRepositoryFactory } from '../domain/booking.repository.factory';
import { BookingCreator } from '../domain/service/booking-creator';
import { CatalogNotFoundError } from './error/catalog-not-found-error';
import { TheaterNotFoundError } from './error/theater-not-found-error';

export class PostBookingUseCaseIn {
  constructor(
    public readonly userId: string,
    public readonly idempotencyId: string,
    public readonly theaterId: string,
    public readonly catalogId: string,
    public readonly quantity: number,
  ) {}
}

export class PostBookingUseCaseOut {
  constructor(public readonly bookingEntity: BookingEntity) {}
}

export class PostBookingUseCase {
  constructor(
    @Inject('DomainEventPublisher')
    private readonly domainEventPublisher: DomainEventPublisher,
    @Inject('UnitOfWork')
    private readonly unitOfWork: UnitOfWork,
    private readonly bookingCreator: BookingCreator,
    @Inject('TheaterRepositoryFactory')
    private readonly theaterRepositoryFactory: TheaterRepositoryFactory,
    @Inject('BookingRepositoryFactory')
    private readonly bookingRepositoryFactory: BookingRepositoryFactory,
  ) {}

  async execute(input: PostBookingUseCaseIn): Promise<PostBookingUseCaseOut> {
    return this.unitOfWork.execute(async (transaction) => {
      const bookingRepository =
        this.bookingRepositoryFactory.create(transaction);
      const theaterRepository =
        this.theaterRepositoryFactory.create(transaction);

      const theaterEntity = await this.getTheaterEntity(
        theaterRepository,
        input.theaterId,
      );

      const catalogEntity = await this.getCatalogEntity(
        theaterRepository,
        input.theaterId,
        input.catalogId,
      );

      const bookingEntity = this.bookingCreator.create(
        input.userId,
        input.idempotencyId,
        theaterEntity,
        catalogEntity,
        input.quantity,
      );

      const createdBookingEntity =
        await bookingRepository.insert(bookingEntity);

      for (const bookingItem of bookingEntity.items) {
        await theaterRepository.decreaseCatalogAvailableQuantity(
          bookingItem.theaterId,
          bookingItem.catalogId,
          bookingItem.quantity,
        );
      }

      return new PostBookingUseCaseOut(createdBookingEntity);
    });
  }

  private async getTheaterEntity(
    theaterRepository: TheaterRepository,
    theaterId: string,
  ): Promise<TheaterEntity> {
    const theaterEntity = await theaterRepository.findById(theaterId);

    if (theaterEntity === null) {
      throw new TheaterNotFoundError("Can't find theater");
    }
    return theaterEntity;
  }

  private async getCatalogEntity(
    theaterRepository: TheaterRepository,
    theaterId: string,
    catalogId: string,
  ): Promise<CatalogEntity> {
    const catalogEntity =
      await theaterRepository.findCatalogByTheaterIdAndCatalogId(
        theaterId,
        catalogId,
      );

    if (catalogEntity === null) {
      throw new CatalogNotFoundError("Can't find catalog");
    }

    return catalogEntity;
  }
}
