import { Catalog, Theater } from '@prisma/client';
import { PrismaTransactionClient } from 'src/common/infrastructure/prisma-unit-of-work';
import { InventoryEntity } from '../domain/inventory.entity';
import { CatalogTier } from '../domain/catalog.entity';
import { CatalogEntity } from '../domain/catalog.entity';
import { InsufficientInventoryError } from '../domain/error/Insufficient-inventory.error';
import { TheaterEntity } from '../domain/theater.entity';
import { TheaterRepository } from '../domain/theater.repository';

export class TheaterRepositoryImpl implements TheaterRepository {
  constructor(private prisma: PrismaTransactionClient) {}

  async findById(id: string): Promise<TheaterEntity | null> {
    const theater = await this.prisma.theater.findUnique({ where: { id } });
    if (!theater) {
      return null;
    }
    return this.convertTo(theater);
  }

  async findAll(): Promise<TheaterEntity[]> {
    const theaters = await this.prisma.theater.findMany({
      orderBy: { createdAt: 'asc' },
    });
    return theaters.map((theater) => this.convertTo(theater));
  }

  async insert(theater: TheaterEntity): Promise<TheaterEntity> {
    const createdTheater = await this.prisma.theater.create({
      data: {
        id: theater.id,
        name: theater.name,
        location: theater.location,
        description: theater.description,
        createdAt: theater.createdAt,
      },
    });
    return this.convertTo(createdTheater);
  }

  private convertTo(theater: Theater): TheaterEntity {
    return new TheaterEntity(
      theater.id,
      theater.name,
      theater.location,
      theater.description,
      theater.createdAt,
    );
  }

  async findCatalogByTheaterId(theaterId: string): Promise<CatalogEntity[]> {
    const catalogs = await this.prisma.catalog.findMany({
      where: { theaterId },
    });

    return catalogs.map((catalog) => this.convertCatalogTo(catalog));
  }

  async findCatalogByTheaterIdAndCatalogId(
    theaterId: string,
    catalogId: string,
  ): Promise<CatalogEntity | null> {
    const catalog = await this.prisma.catalog.findFirst({
      where: {
        theaterId,
        id: catalogId,
      },
    });
    if (!catalog) {
      return null;
    }
    return this.convertCatalogTo(catalog);
  }

  async insertCatalog(catalogEntity: CatalogEntity): Promise<CatalogEntity> {
    const catalog = await this.prisma.catalog.create({
      data: {
        id: catalogEntity.id,
        theaterId: catalogEntity.theaterId,
        tier: catalogEntity.tier,
        price: catalogEntity.price,
        totalQuantity: catalogEntity.inventory.totalQuantity,
        availableQuantity: catalogEntity.inventory.availableQuantity,
      },
    });

    return this.convertCatalogTo(catalog);
  }

  async increaseCatalogAvailableQuantity(
    theaterId: string,
    catalogId: string,
    quantity: number,
  ): Promise<void> {
    await this.prisma.catalog.updateMany({
      where: {
        id: catalogId,
        theaterId: theaterId,
      },
      data: {
        availableQuantity: {
          increment: quantity,
        },
      },
    });
  }

  async decreaseCatalogAvailableQuantity(
    theaterId: string,
    catalogId: string,
    quantity: number,
  ): Promise<void> {
    const result = await this.prisma.catalog.updateMany({
      where: {
        id: catalogId,
        theaterId: theaterId,
        availableQuantity: { gte: quantity },
      },
      data: {
        availableQuantity: {
          decrement: quantity,
        },
      },
    });

    if (result.count === 0) {
      throw new InsufficientInventoryError('Not enough available quantity');
    }
  }

  private convertCatalogTo(catalog: Catalog): CatalogEntity {
    const catalogEntity = new CatalogEntity(
      catalog.id,
      catalog.theaterId,
      catalog.tier as CatalogTier,
      catalog.price,
      new InventoryEntity(catalog.totalQuantity, catalog.availableQuantity),
      catalog.createdAt,
    );

    return catalogEntity;
  }
}
