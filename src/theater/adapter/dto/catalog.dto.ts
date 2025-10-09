import { CatalogEntity } from 'src/theater/domain/catalog.entity';
import { InventoryDto } from './inventory.dto';

export enum CatalogTier {
  VIP = 'VIP',
  FRONT_ROW = 'FRONT_ROW',
  GENERAL_ADMISSION = 'GENERAL_ADMISSION',
}

export class CatalogDto {
  /**
   * Catalog Id
   */
  id: string;

  /**
   * Theater Id
   */
  theaterId: string;

  /**
   * Catalog tier
   */
  tier: CatalogTier;

  /**
   * Catalog price
   */
  price: number;

  /**
   * Catalog inventory
   */
  inventory: InventoryDto;

  /**
   * Catalog creation date
   */
  createdAt: Date;

  static fromEntity(entity: CatalogEntity): CatalogDto {
    const catalogDto = new CatalogDto();
    catalogDto.id = entity.id;
    catalogDto.theaterId = entity.theaterId;
    catalogDto.tier = entity.tier;
    catalogDto.price = entity.price;
    catalogDto.inventory = InventoryDto.fromEntity(entity.inventory);
    catalogDto.createdAt = entity.createdAt;
    return catalogDto;
  }
}
