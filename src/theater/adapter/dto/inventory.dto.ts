import { InventoryEntity } from 'src/theater/domain/inventory.entity';

export class InventoryDto {
  /**
   * Total inventory quantity
   */
  totalQuantity: number;

  /**
   * Available inventory quantity
   */
  availableQuantity: number;

  static fromEntity(entity: InventoryEntity): InventoryDto {
    const inventoryDto = new InventoryDto();
    inventoryDto.totalQuantity = entity.totalQuantity;
    inventoryDto.availableQuantity = entity.availableQuantity;
    return inventoryDto;
  }
}
