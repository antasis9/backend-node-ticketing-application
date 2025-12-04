import { CatalogEntity } from './catalog.entity';
import { TheaterEntity } from './theater.entity';

export interface TheaterRepository {
  findById(id: string): Promise<TheaterEntity | null>;

  findAll(): Promise<TheaterEntity[]>;

  insert(theater: TheaterEntity): Promise<TheaterEntity>;

  // Catalog
  findCatalogByTheaterId(theaterId: string): Promise<CatalogEntity[]>;

  findCatalogByTheaterIdAndCatalogId(
    theaterId: string,
    catalogId: string,
  ): Promise<CatalogEntity | null>;

  insertCatalog(catalog: CatalogEntity): Promise<CatalogEntity>;

  // Inventory
  increaseCatalogAvailableQuantity(
    theaterId: string,
    catalogId: string,
    quantity: number,
  ): Promise<void>;

  decreaseCatalogAvailableQuantity(
    theaterId: string,
    catalogId: string,
    quantity: number,
  ): Promise<void>;
}
