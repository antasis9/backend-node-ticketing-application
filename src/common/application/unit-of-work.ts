export interface UnitOfWork {
  /**
   * Execute a function within a transaction
   * If the function throws, the transaction will rollback
   */
  execute<T>(work: (transaction: TransactionContext) => Promise<T>): Promise<T>;
}

/**
 * Transaction context
 * This is a placeholder for transaction context, which can be a database transaction or any other context
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface TransactionContext {}
