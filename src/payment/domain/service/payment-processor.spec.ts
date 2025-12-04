import { Test, TestingModule } from '@nestjs/testing';
import { PaymentProcessor } from './payment-processor';
import { PaymentEntity } from '../payment.entity';
import { PaymentCreatedEvent } from '../event/payment-created.event';

describe('PaymentProcessor', () => {
  let paymentProcessor: PaymentProcessor;
  let mockIdGenerator: any;

  beforeEach(async () => {
    mockIdGenerator = {
      generate: jest.fn().mockReturnValue('generated-payment-id'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentProcessor,
        {
          provide: 'IdGenerator',
          useValue: mockIdGenerator,
        },
      ],
    }).compile();

    paymentProcessor = module.get<PaymentProcessor>(PaymentProcessor);
  });

  it('should be defined', () => {
    expect(paymentProcessor).toBeDefined();
  });

  describe('create', () => {
    it('should create a payment entity with generated id', () => {
      const externalPaymentGatewayId = 'gateway-id-1';
      const externalPaymentId = 'external-payment-id-1';
      const price = 100;
      const currency = 'USD';
      const bookingId = 'booking-id-1';
      const completedAt = new Date('2025-01-01');

      const paymentEntity = paymentProcessor.create(
        externalPaymentGatewayId,
        externalPaymentId,
        price,
        currency,
        bookingId,
        completedAt,
      );

      expect(paymentEntity).toBeInstanceOf(PaymentEntity);
      expect(paymentEntity.id).toBe('generated-payment-id');
      expect(paymentEntity.externalPaymentGatewayId).toBe(
        externalPaymentGatewayId,
      );
      expect(paymentEntity.externalPaymentId).toBe(externalPaymentId);
      expect(paymentEntity.price).toBe(price);
      expect(paymentEntity.currency).toBe(currency);
      expect(paymentEntity.bookingId).toBe(bookingId);
      expect(paymentEntity.completedAt).toBe(completedAt);
      expect(mockIdGenerator.generate).toHaveBeenCalled();
    });

    it('should add PaymentCreatedEvent to the payment entity', () => {
      const paymentEntity = paymentProcessor.create(
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date('2025-01-01'),
      );

      const domainEvents = paymentEntity.pullDomainEvents();

      expect(domainEvents).toHaveLength(1);
      expect(domainEvents[0]).toBeInstanceOf(PaymentCreatedEvent);
      expect((domainEvents[0] as PaymentCreatedEvent).id).toBe(
        'generated-payment-id',
      );
    });

    it('should create payment with different prices', () => {
      const prices = [0, 50, 100, 1000, 99.99];

      prices.forEach((price) => {
        const paymentEntity = paymentProcessor.create(
          'gateway-id-1',
          'external-payment-id-1',
          price,
          'USD',
          'booking-id-1',
          new Date('2025-01-01'),
        );

        expect(paymentEntity.price).toBe(price);
      });
    });

    it('should create payment with different currencies', () => {
      const currencies = ['USD', 'EUR', 'GBP', 'JPY'];

      currencies.forEach((currency) => {
        const paymentEntity = paymentProcessor.create(
          'gateway-id-1',
          'external-payment-id-1',
          100,
          currency,
          'booking-id-1',
          new Date('2025-01-01'),
        );

        expect(paymentEntity.currency).toBe(currency);
      });
    });

    it('should generate unique ids for multiple payments', () => {
      mockIdGenerator.generate
        .mockReturnValueOnce('payment-id-1')
        .mockReturnValueOnce('payment-id-2')
        .mockReturnValueOnce('payment-id-3');

      const payment1 = paymentProcessor.create(
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date('2025-01-01'),
      );

      const payment2 = paymentProcessor.create(
        'gateway-id-1',
        'external-payment-id-2',
        200,
        'USD',
        'booking-id-2',
        new Date('2025-01-02'),
      );

      const payment3 = paymentProcessor.create(
        'gateway-id-1',
        'external-payment-id-3',
        300,
        'USD',
        'booking-id-3',
        new Date('2025-01-03'),
      );

      expect(payment1.id).toBe('payment-id-1');
      expect(payment2.id).toBe('payment-id-2');
      expect(payment3.id).toBe('payment-id-3');
      expect(mockIdGenerator.generate).toHaveBeenCalledTimes(3);
    });

    it('should preserve all payment details correctly', () => {
      const completedAt = new Date('2025-06-15T10:30:00Z');

      const paymentEntity = paymentProcessor.create(
        'stripe-gateway',
        'ch_3abc123',
        250.75,
        'EUR',
        'booking-abc-123',
        completedAt,
      );

      expect(paymentEntity.externalPaymentGatewayId).toBe('stripe-gateway');
      expect(paymentEntity.externalPaymentId).toBe('ch_3abc123');
      expect(paymentEntity.price).toBe(250.75);
      expect(paymentEntity.currency).toBe('EUR');
      expect(paymentEntity.bookingId).toBe('booking-abc-123');
      expect(paymentEntity.completedAt).toBe(completedAt);
    });
  });
});
