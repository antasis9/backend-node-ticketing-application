export class BookingItemEntity {
  /**
   * Booking Item Id
   */
  private _id: string;

  /**
   * Booking Id
   */
  private _bookingId: string;

  /**
   * Theater Id
   */
  private _theaterId: string;

  /**
   * Catalog Id
   */
  private _catalogId: string;

  /**
   * Quantity
   */
  private _quantity: number;

  /**
   * Price
   */
  private _price: number;

  /**
   * Created At
   */
  private _createdAt: Date;

  constructor(
    id: string,
    bookingId: string,
    theaterId: string,
    catalogId: string,
    quantity: number,
    price: number,
    createdAt: Date,
  ) {
    this._id = id;
    this._theaterId = theaterId;
    this._bookingId = bookingId;
    this._catalogId = catalogId;
    this._quantity = quantity;
    this._price = price;
    this._createdAt = createdAt;
  }

  get id(): string {
    return this._id;
  }

  get theaterId(): string {
    return this._theaterId;
  }

  get bookingId(): string {
    return this._bookingId;
  }

  get catalogId(): string {
    return this._catalogId;
  }

  get quantity(): number {
    return this._quantity;
  }

  set quantity(quantity: number) {
    this._quantity = quantity;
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
}
