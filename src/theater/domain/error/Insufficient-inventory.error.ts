export class InsufficientInventoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InsufficientInventoryError';
  }
}
