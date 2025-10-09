import assert from 'assert';
import { InsufficientInventoryError } from './error/Insufficient-inventory.error';

export class InventoryEntity {
  /**
   * Total inventory quantity
   */
  private _totalQuantity: number;

  /**
   * Available inventory quantity
   */
  private _availableQuantity: number;

  constructor(totalQuantity: number, availableQuantity: number) {
    this._totalQuantity = totalQuantity;
    this._availableQuantity = availableQuantity;
  }

  get totalQuantity(): number {
    return this._totalQuantity;
  }

  get availableQuantity(): number {
    return this._availableQuantity;
  }

  // TODO: we need to implement this method for 'cancel' functionality.
  // public increaseAvailableQuantity(amount: number): void {}

  public decreaseAvailableQuantity(amount: number): void {
    assert(amount >= 0, 'Amount must be non-negative');

    if (this._availableQuantity - amount < 0) {
      throw new InsufficientInventoryError(
        'Available quantity cannot be negative after decrease',
      );
    }

    this._availableQuantity -= amount;
  }
}
