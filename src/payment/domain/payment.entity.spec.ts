import { PaymentEntity } from './payment.entity';
import { PaymentCreatedEvent } from './event/payment-created.event';

describe('PaymentEntity', () => {
  describe('constructor', () => {
    it('should create a payment entity with all properties', () => {
      const id = 'payment-id-1';
      const externalPaymentGatewayId = 'gateway-id-1';
      const externalPaymentId = 'external-payment-id-1';
      const price = 100;
      const currency = 'USD';
      const bookingId = 'booking-id-1';
      const completedAt = new Date('2025-01-01');

      const payment = new PaymentEntity(
        id,
        externalPaymentGatewayId,
        externalPaymentId,
        price,
        currency,
        bookingId,
        completedAt,
      );

      expect(payment.id).toBe(id);
      expect(payment.externalPaymentGatewayId).toBe(externalPaymentGatewayId);
      expect(payment.externalPaymentId).toBe(externalPaymentId);
      expect(payment.price).toBe(price);
      expect(payment.currency).toBe(currency);
      expect(payment.bookingId).toBe(bookingId);
      expect(payment.completedAt).toBe(completedAt);
    });

    it('should create payment entity with zero price', () => {
      const payment = new PaymentEntity(
        'payment-id',
        'gateway-id',
        'external-payment-id',
        0,
        'USD',
        'booking-id',
        new Date(),
      );

      expect(payment.price).toBe(0);
    });

    it('should create payment entity with decimal price', () => {
      const price = 99.99;
      const payment = new PaymentEntity(
        'payment-id',
        'gateway-id',
        'external-payment-id',
        price,
        'USD',
        'booking-id',
        new Date(),
      );

      expect(payment.price).toBe(price);
    });

    it('should create payment entity with different currencies', () => {
      const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD'];

      currencies.forEach((currency) => {
        const payment = new PaymentEntity(
          'payment-id',
          'gateway-id',
          'external-payment-id',
          100,
          currency,
          'booking-id',
          new Date(),
        );

        expect(payment.currency).toBe(currency);
      });
    });
  });

  describe('getters', () => {
    let payment: PaymentEntity;
    const testData = {
      id: 'payment-id-1',
      externalPaymentGatewayId: 'gateway-id-1',
      externalPaymentId: 'external-payment-id-1',
      price: 150.5,
      currency: 'USD',
      bookingId: 'booking-id-1',
      completedAt: new Date('2025-01-15T10:30:00Z'),
    };

    beforeEach(() => {
      payment = new PaymentEntity(
        testData.id,
        testData.externalPaymentGatewayId,
        testData.externalPaymentId,
        testData.price,
        testData.currency,
        testData.bookingId,
        testData.completedAt,
      );
    });

    it('should return correct id', () => {
      expect(payment.id).toBe(testData.id);
    });

    it('should return correct externalPaymentGatewayId', () => {
      expect(payment.externalPaymentGatewayId).toBe(
        testData.externalPaymentGatewayId,
      );
    });

    it('should return correct externalPaymentId', () => {
      expect(payment.externalPaymentId).toBe(testData.externalPaymentId);
    });

    it('should return correct price', () => {
      expect(payment.price).toBe(testData.price);
    });

    it('should return correct currency', () => {
      expect(payment.currency).toBe(testData.currency);
    });

    it('should return correct bookingId', () => {
      expect(payment.bookingId).toBe(testData.bookingId);
    });

    it('should return correct completedAt', () => {
      expect(payment.completedAt).toBe(testData.completedAt);
    });
  });

  describe('domain events', () => {
    it('should be able to add domain events', () => {
      const payment = new PaymentEntity(
        'payment-id-1',
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date(),
      );

      const event = new PaymentCreatedEvent('payment-id-1');
      payment.addDomainEvent(event);

      const events = payment.pullDomainEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBe(event);
    });

    it('should be able to add multiple domain events', () => {
      const payment = new PaymentEntity(
        'payment-id-1',
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date(),
      );

      const event1 = new PaymentCreatedEvent('payment-id-1');
      const event2 = new PaymentCreatedEvent('payment-id-2');

      payment.addDomainEvent(event1);
      payment.addDomainEvent(event2);

      const events = payment.pullDomainEvents();
      expect(events).toHaveLength(2);
      expect(events[0]).toBe(event1);
      expect(events[1]).toBe(event2);
    });

    it('should clear domain events after pulling them', () => {
      const payment = new PaymentEntity(
        'payment-id-1',
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date(),
      );

      payment.addDomainEvent(new PaymentCreatedEvent('payment-id-1'));

      const firstPull = payment.pullDomainEvents();
      expect(firstPull).toHaveLength(1);

      const secondPull = payment.pullDomainEvents();
      expect(secondPull).toHaveLength(0);
    });

    it('should be able to clear domain events', () => {
      const payment = new PaymentEntity(
        'payment-id-1',
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date(),
      );

      payment.addDomainEvent(new PaymentCreatedEvent('payment-id-1'));
      payment.clearDomainEvents();

      const events = payment.pullDomainEvents();
      expect(events).toHaveLength(0);
    });
  });

  describe('immutability', () => {
    it('should not allow modification of properties through getters', () => {
      const payment = new PaymentEntity(
        'payment-id-1',
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date('2025-01-01'),
      );

      // Attempt to modify (should not work since they're getters)
      // This test verifies the properties are read-only
      expect(() => {
        (payment as any).id = 'new-id';
      }).toThrow();
    });

    it('should maintain independent state for multiple instances', () => {
      const payment1 = new PaymentEntity(
        'payment-id-1',
        'gateway-id-1',
        'external-payment-id-1',
        100,
        'USD',
        'booking-id-1',
        new Date('2025-01-01'),
      );

      const payment2 = new PaymentEntity(
        'payment-id-2',
        'gateway-id-2',
        'external-payment-id-2',
        200,
        'EUR',
        'booking-id-2',
        new Date('2025-01-02'),
      );

      expect(payment1.id).toBe('payment-id-1');
      expect(payment2.id).toBe('payment-id-2');
      expect(payment1.price).toBe(100);
      expect(payment2.price).toBe(200);
      expect(payment1.currency).toBe('USD');
      expect(payment2.currency).toBe('EUR');
    });
  });
});
