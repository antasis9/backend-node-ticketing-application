import { AggregateRoot } from 'src/common/domain/aggregate-root';
import { CatalogEntity } from './catalog.entity';
import assert from 'assert';

export class TheaterEntity extends AggregateRoot {
  /**
   * Theater Id
   */
  private _id: string;

  /**
   * Theater name
   */
  private _name: string;

  /**
   * Theater location
   */
  private _location: string;

  /**
   * Theater description
   */
  private _description: string;

  /**
   * Theater creation date
   */
  private _createdAt: Date;

  constructor(
    id: string,
    name: string,
    location: string,
    description: string,
    createdAt: Date,
  ) {
    super();

    this._id = id;
    this._name = name;
    this._location = location;
    this._description = description;
    this._createdAt = createdAt;
  }

  get id(): string {
    return this._id;
  }

  get name(): string {
    return this._name;
  }

  set name(name: string) {
    this._name = name;
  }

  get location(): string {
    return this._location;
  }

  set location(location: string) {
    this._location = location;
  }

  get description(): string {
    return this._description;
  }

  set description(description: string) {
    this._description = description;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  decreaseCatalogAvailableQuantity(
    catalogEntity: CatalogEntity,
    quantity: number,
  ): void {
    assert(catalogEntity.theaterId === this._id);

    catalogEntity.decreaseAvailableQuantity(quantity);
  }
}
