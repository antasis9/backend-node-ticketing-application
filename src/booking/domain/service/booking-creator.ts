import { Inject, Injectable } from '@nestjs/common';
import type { IdGenerator } from 'src/common/domain/id-generator';
import { CatalogEntity } from 'src/theater/domain/catalog.entity';
import { TheaterEntity } from 'src/theater/domain/theater.entity';
import { BookingItemEntity } from '../booking-item.entity';
import { BookingEntity, BookingStatus } from '../booking.entity';

@Injectable()
export class BookingCreator {
  constructor(
    @Inject('IdGenerator')
    private readonly idGenerator: IdGenerator,
  ) {}

  create(
    userId: string,
    idempotencyId: string,
    theaterEntity: TheaterEntity,
    catalogEntity: CatalogEntity,
    quantity: number,
  ): BookingEntity {
    const bookingEntity = new BookingEntity(
      this.idGenerator.generate(),
      userId,
      BookingStatus.Pending,
      idempotencyId,
      new Date(),
    );

    const bookingItemEntity = new BookingItemEntity(
      this.idGenerator.generate(),
      bookingEntity.id,
      catalogEntity.theaterId,
      catalogEntity.id,
      quantity,
      catalogEntity.price * quantity,
      new Date(),
    );

    // Currently, we only support one item per booking.
    // In the future, we might want to support multiple items per booking.
    bookingEntity.addItem(bookingItemEntity);

    // the catalog and inventory are part of the Theater bounded context,
    // so we need to call a method on the Theater entity to perform this action.
    theaterEntity.decreaseCatalogAvailableQuantity(catalogEntity, quantity);

    return bookingEntity;
  }
}
