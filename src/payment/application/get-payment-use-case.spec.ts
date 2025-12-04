import { Test, TestingModule } from '@nestjs/testing';
import {
  GetPaymentUseCase,
  GetPaymentUseCaseIn,
  GetPaymentUseCaseOut,
} from './get-payment-use-case';
import { PaymentEntity } from '../domain/payment.entity';
import { PaymentNotFoundError } from './error/payment-not-found.error';

describe('GetPaymentUseCase', () => {
  let getPaymentUseCase: GetPaymentUseCase;
  let mockUnitOfWork: any;
  let mockPaymentRepositoryFactory: any;
  let mockPaymentRepository: any;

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
    mockPaymentRepository = {
      findByBookingId: jest.fn(),
    };

    mockPaymentRepositoryFactory = {
      create: jest.fn().mockReturnValue(mockPaymentRepository),
    };

    mockUnitOfWork = {
      execute: jest.fn((callback) => callback({})),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPaymentUseCase,
        {
          provide: 'UnitOfWork',
          useValue: mockUnitOfWork,
        },
        {
          provide: 'PaymentRepositoryFactory',
          useValue: mockPaymentRepositoryFactory,
        },
      ],
    }).compile();

    getPaymentUseCase = module.get<GetPaymentUseCase>(GetPaymentUseCase);
  });

  it('should be defined', () => {
    expect(getPaymentUseCase).toBeDefined();
  });

  describe('execute', () => {
    it('should retrieve a payment by booking id successfully', async () => {
      const input = new GetPaymentUseCaseIn('booking-id-1');

      mockPaymentRepository.findByBookingId.mockResolvedValue(
        mockPaymentEntity,
      );

      const result = await getPaymentUseCase.execute(input);

      expect(result).toBeInstanceOf(GetPaymentUseCaseOut);
      expect(result.payment).toBe(mockPaymentEntity);
      expect(mockPaymentRepository.findByBookingId).toHaveBeenCalledWith(
        'booking-id-1',
      );
    });

    it('should throw PaymentNotFoundError when payment does not exist', async () => {
      const input = new GetPaymentUseCaseIn('non-existent-booking-id');

      mockPaymentRepository.findByBookingId.mockResolvedValue(null);

      await expect(getPaymentUseCase.execute(input)).rejects.toThrow(
        PaymentNotFoundError,
      );
      await expect(getPaymentUseCase.execute(input)).rejects.toThrow(
        'Payment not found',
      );
    });

    it('should create payment repository from factory within transaction', async () => {
      const input = new GetPaymentUseCaseIn('booking-id-1');

      mockPaymentRepository.findByBookingId.mockResolvedValue(
        mockPaymentEntity,
      );

      await getPaymentUseCase.execute(input);

      expect(mockUnitOfWork.execute).toHaveBeenCalled();
      expect(mockPaymentRepositoryFactory.create).toHaveBeenCalled();
    });

    it('should use the correct booking id when searching', async () => {
      const bookingId = 'specific-booking-id-123';
      const input = new GetPaymentUseCaseIn(bookingId);

      mockPaymentRepository.findByBookingId.mockResolvedValue(
        mockPaymentEntity,
      );

      await getPaymentUseCase.execute(input);

      expect(mockPaymentRepository.findByBookingId).toHaveBeenCalledWith(
        bookingId,
      );
    });
  });
});
