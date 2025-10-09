import { InventoryEntity } from './inventory.entity';

export enum CatalogTier {
  VIP = 'VIP',
  FRONT_ROW = 'FRONT_ROW',
  GENERAL_ADMISSION = 'GENERAL_ADMISSION',
}

export class CatalogEntity {
  private _id: string;
  private _theaterId: string;
  private _tier: CatalogTier;
  private _price: number;
  private _inventory: InventoryEntity;
  private _createdAt: Date;

  constructor(
    id: string,
    theaterId: string,
    tier: CatalogTier,
    price: number,
    inventory: InventoryEntity,
    createdAt: Date,
  ) {
    this._id = id;
    this._theaterId = theaterId;
    this._tier = tier;
    this._price = price;
    this._inventory = inventory;
    this._createdAt = createdAt;
  }

  get id(): string {
    return this._id;
  }

  get theaterId(): string {
    return this._theaterId;
  }

  get tier(): CatalogTier {
    return this._tier;
  }

  get price(): number {
    return this._price;
  }

  set price(price: number) {
    this._price = price;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  get inventory(): InventoryEntity {
    return this._inventory;
  }

  decreaseAvailableQuantity(quantity: number): void {
    this._inventory.decreaseAvailableQuantity(quantity);
  }
}
