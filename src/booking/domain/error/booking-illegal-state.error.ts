export class BookingIllegalStateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BookingIllegalStateError';
  }
}
