export class DuplicatedPaymentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DuplicatedPaymentError';
  }
}
