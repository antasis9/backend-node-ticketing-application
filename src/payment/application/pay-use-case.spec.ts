import { Test, TestingModule } from '@nestjs/testing';
import { PayUseCase, PayUseCaseIn, PayUseCaseOut } from './pay-use-case';
import { PaymentProcessor } from '../domain/service/payment-processor';
import { PaymentEntity } from '../domain/payment.entity';
import { BookingNotFoundError } from '../domain/error/booking-not-found.error';
import { BookingEntity } from 'src/booking/domain/booking.entity';
import { PaymentCreatedEvent } from '../domain/event/payment-created.event';

describe('PayUseCase', () => {
  let payUseCase: PayUseCase;
  let mockDomainEventPublisher: any;
  let mockPaymentProcessor: any;
  let mockPaymentGateway: any;
  let mockUnitOfWork: any;
  let mockBookingRepositoryFactory: any;
  let mockPaymentRepositoryFactory: any;
  let mockBookingRepository: any;
  let mockPaymentRepository: any;

  const mockBookingEntity = new BookingEntity(
    'booking-id-1',
    'event-id-1',
    'user-id-1',
    100,
    new Date('2025-01-15'),
  );

  const mockPaymentEntity = new PaymentEntity(
    'payment-id-1',
    'gateway-id-1',
    'external-payment-id-1',
    100,
    'USD',
    'booking-id-1',
    new Date('2025-01-01'),
  );

  beforeEach(async () => {
    mockBookingRepository = {
      findById: jest.fn(),
    };

    mockPaymentRepository = {
      insert: jest.fn(),
      findById: jest.fn(),
      findByBookingId: jest.fn(),
    };

    mockBookingRepositoryFactory = {
      create: jest.fn().mockReturnValue(mockBookingRepository),
    };

    mockPaymentRepositoryFactory = {
      create: jest.fn().mockReturnValue(mockPaymentRepository),
    };

    mockPaymentGateway = {
      paymentGatewayId: 'gateway-id-1',
      pay: jest.fn(),
    };

    mockPaymentProcessor = {
      create: jest.fn(),
    };

    mockDomainEventPublisher = {
      publish: jest.fn(),
    };

    mockUnitOfWork = {
      execute: jest.fn((callback) => callback({})),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PayUseCase,
        {
          provide: 'DomainEventPublisher',
          useValue: mockDomainEventPublisher,
        },
        {
          provide: PaymentProcessor,
          useValue: mockPaymentProcessor,
        },
        {
          provide: 'PaymentGateway',
          useValue: mockPaymentGateway,
        },
        {
          provide: 'UnitOfWork',
          useValue: mockUnitOfWork,
        },
        {
          provide: 'BookingRepositoryFactory',
          useValue: mockBookingRepositoryFactory,
        },
        {
          provide: 'PaymentRepositoryFactory',
          useValue: mockPaymentRepositoryFactory,
        },
      ],
    }).compile();

    payUseCase = module.get<PayUseCase>(PayUseCase);
  });

  it('should be defined', () => {
    expect(payUseCase).toBeDefined();
  });

  describe('execute', () => {
    it('should create a payment successfully', async () => {
      const input = new PayUseCaseIn('booking-id-1');
      const paymentGatewayResponse = {
        paymentId: 'external-payment-id-1',
        amount: 100,
        currency: 'USD',
        completedAt: new Date('2025-01-01'),
      };

      mockBookingRepository.findById.mockResolvedValue(mockBookingEntity);
      mockPaymentGateway.pay.mockResolvedValue(paymentGatewayResponse);
      mockPaymentProcessor.create.mockReturnValue(mockPaymentEntity);
      mockPaymentRepository.insert.mockResolvedValue(mockPaymentEntity);

      // Mock the domain events
      jest.spyOn(mockPaymentEntity, 'pullDomainEvents').mockReturnValue([
        new PaymentCreatedEvent(mockPaymentEntity.id),
      ]);

      const result = await payUseCase.execute(input);

      expect(result).toBeInstanceOf(PayUseCaseOut);
      expect(result.paymentEntity).toBe(mockPaymentEntity);
      expect(mockBookingRepository.findById).toHaveBeenCalledWith(
        'booking-id-1',
      );
      expect(mockPaymentGateway.pay).toHaveBeenCalledWith(
        mockBookingEntity.id,
        mockBookingEntity.price,
        'USD',
      );
      expect(mockPaymentProcessor.create).toHaveBeenCalledWith(
        mockPaymentGateway.paymentGatewayId,
        paymentGatewayResponse.paymentId,
        paymentGatewayResponse.amount,
        paymentGatewayResponse.currency,
        mockBookingEntity.id,
        paymentGatewayResponse.completedAt,
      );
      expect(mockPaymentRepository.insert).toHaveBeenCalledWith(
        mockPaymentEntity,
      );
      expect(mockDomainEventPublisher.publish).toHaveBeenCalledWith(
        expect.any(PaymentCreatedEvent),
      );
    });

    it('should throw BookingNotFoundError when booking does not exist', async () => {
      const input = new PayUseCaseIn('non-existent-booking-id');

      mockBookingRepository.findById.mockResolvedValue(null);

      await expect(payUseCase.execute(input)).rejects.toThrow(
        BookingNotFoundError,
      );
      await expect(payUseCase.execute(input)).rejects.toThrow(
        'Booking not found',
      );
      expect(mockPaymentGateway.pay).not.toHaveBeenCalled();
      expect(mockPaymentProcessor.create).not.toHaveBeenCalled();
    });

    it('should use booking id as idempotency key', async () => {
      const input = new PayUseCaseIn('booking-id-1');
      const paymentGatewayResponse = {
        paymentId: 'external-payment-id-1',
        amount: 100,
        currency: 'USD',
        completedAt: new Date('2025-01-01'),
      };

      mockBookingRepository.findById.mockResolvedValue(mockBookingEntity);
      mockPaymentGateway.pay.mockResolvedValue(paymentGatewayResponse);
      mockPaymentProcessor.create.mockReturnValue(mockPaymentEntity);
      mockPaymentRepository.insert.mockResolvedValue(mockPaymentEntity);
      jest.spyOn(mockPaymentEntity, 'pullDomainEvents').mockReturnValue([]);

      await payUseCase.execute(input);

      expect(mockPaymentGateway.pay).toHaveBeenCalledWith(
        mockBookingEntity.id,
        expect.any(Number),
        expect.any(String),
      );
    });

    it('should create repositories from factories within transaction', async () => {
      const input = new PayUseCaseIn('booking-id-1');
      const paymentGatewayResponse = {
        paymentId: 'external-payment-id-1',
        amount: 100,
        currency: 'USD',
        completedAt: new Date('2025-01-01'),
      };

      mockBookingRepository.findById.mockResolvedValue(mockBookingEntity);
      mockPaymentGateway.pay.mockResolvedValue(paymentGatewayResponse);
      mockPaymentProcessor.create.mockReturnValue(mockPaymentEntity);
      mockPaymentRepository.insert.mockResolvedValue(mockPaymentEntity);
      jest.spyOn(mockPaymentEntity, 'pullDomainEvents').mockReturnValue([]);

      await payUseCase.execute(input);

      expect(mockUnitOfWork.execute).toHaveBeenCalled();
      expect(mockBookingRepositoryFactory.create).toHaveBeenCalled();
      expect(mockPaymentRepositoryFactory.create).toHaveBeenCalled();
    });

    it('should publish all domain events from payment entity', async () => {
      const input = new PayUseCaseIn('booking-id-1');
      const paymentGatewayResponse = {
        paymentId: 'external-payment-id-1',
        amount: 100,
        currency: 'USD',
        completedAt: new Date('2025-01-01'),
      };

      const event1 = new PaymentCreatedEvent('payment-id-1');
      const event2 = new PaymentCreatedEvent('payment-id-2');

      mockBookingRepository.findById.mockResolvedValue(mockBookingEntity);
      mockPaymentGateway.pay.mockResolvedValue(paymentGatewayResponse);
      mockPaymentProcessor.create.mockReturnValue(mockPaymentEntity);
      mockPaymentRepository.insert.mockResolvedValue(mockPaymentEntity);
      jest
        .spyOn(mockPaymentEntity, 'pullDomainEvents')
        .mockReturnValue([event1, event2]);

      await payUseCase.execute(input);

      expect(mockDomainEventPublisher.publish).toHaveBeenCalledTimes(2);
      expect(mockDomainEventPublisher.publish).toHaveBeenCalledWith(event1);
      expect(mockDomainEventPublisher.publish).toHaveBeenCalledWith(event2);
    });
  });
});
