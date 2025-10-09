export class BookingConcurrencyError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingConcurrencyError';
  }
}
