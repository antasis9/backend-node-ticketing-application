export class DuplicatedBookingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DuplicatedBookingError';
  }
}
