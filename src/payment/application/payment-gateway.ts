export interface PaymentGateway {
  get paymentGatewayId(): string;

  pay(
    idempotencyId: string,
    amount: number,
    currency: string,
  ): Promise<{
    paymentId: string;
    amount: number;
    currency: string;
    completedAt: Date;
  }>;
}
