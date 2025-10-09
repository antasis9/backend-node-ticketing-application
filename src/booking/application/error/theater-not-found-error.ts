export class TheaterNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TheaterNotFoundError';
  }
}
