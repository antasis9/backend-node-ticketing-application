import { AggregateRoot } from 'src/common/domain/aggregate-root';

export class UserEntity extends AggregateRoot {
  /**
   * User Id
   */
  private _id: string;

  /**
   * User name
   */
  private _name: string;

  /**
   * User creation date
   */
  private _createdAt: Date;

  constructor(id: string, name: string, createdAt: Date) {
    super();

    this._id = id;
    this._name = name;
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

  get createdAt(): Date {
    return this._createdAt;
  }
}
