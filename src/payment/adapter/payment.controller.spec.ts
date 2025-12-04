import { Test, TestingModule } from '@nestjs/testing';
import { Response } from 'express';
import { PaymentController } from './payment.controller';
import {
  GetPaymentUseCase,
  GetPaymentUseCaseIn,
  GetPaymentUseCaseOut,
} from '../application/get-payment-use-case';
import {
  PayUseCase,
  PayUseCaseIn,
  PayUseCaseOut,
} from '../application/pay-use-case';
import { PaymentEntity } from '../domain/payment.entity';
import { DuplicatedPaymentError } from '../domain/error/duplicated-payment.error';
import { BookingNotFoundError } from '../domain/error/booking-not-found.error';
import { PaymentGatewayError } from '../application/error/payment-gateway.error';
import { BadRequestException, BadGatewayException } from '@nestjs/common';

describe('PaymentController', () => {
  let controller: PaymentController;
  let getPaymentUseCase: GetPaymentUseCase;
  let payUseCase: PayUseCase;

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
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        {
          provide: GetPaymentUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
        {
          provide: PayUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PaymentController>(PaymentController);
    getPaymentUseCase = module.get<GetPaymentUseCase>(GetPaymentUseCase);
    payUseCase = module.get<PayUseCase>(PayUseCase);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('pay', () => {
    let mockResponse: Response;

    beforeEach(() => {
      mockResponse = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      } as unknown as Response;
    });

    it('should create a payment successfully', async () => {
      const payRequestDto = { bookingId: 'booking-id-1' };
      const payUseCaseOut = new PayUseCaseOut(mockPaymentEntity);

      jest.spyOn(payUseCase, 'execute').mockResolvedValue(payUseCaseOut);

      await controller.pay(payRequestDto, mockResponse);

      expect(payUseCase.execute).toHaveBeenCalledWith(
        new PayUseCaseIn(payRequestDto.bookingId),
      );
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: mockPaymentEntity.id,
          externalPaymentGatewayId: mockPaymentEntity.externalPaymentGatewayId,
          externalPaymentId: mockPaymentEntity.externalPaymentId,
          price: mockPaymentEntity.price,
          currency: mockPaymentEntity.currency,
          bookingId: mockPaymentEntity.bookingId,
          completedAt: mockPaymentEntity.completedAt,
        }),
      );
    });

    it('should throw BadRequestException when booking is not found', async () => {
      const payRequestDto = { bookingId: 'non-existent-booking' };

      jest
        .spyOn(payUseCase, 'execute')
        .mockRejectedValue(new BookingNotFoundError('Booking not found'));

      await expect(controller.pay(payRequestDto, mockResponse)).rejects.toThrow(
        BadRequestException,
      );
      await expect(controller.pay(payRequestDto, mockResponse)).rejects.toThrow(
        "Booking doesn't exist",
      );
    });

    it('should throw BadGatewayException when payment gateway fails', async () => {
      const payRequestDto = { bookingId: 'booking-id-1' };

      jest
        .spyOn(payUseCase, 'execute')
        .mockRejectedValue(
          new PaymentGatewayError('Payment gateway unavailable'),
        );

      await expect(controller.pay(payRequestDto, mockResponse)).rejects.toThrow(
        BadGatewayException,
      );
      await expect(controller.pay(payRequestDto, mockResponse)).rejects.toThrow(
        'Payment gateway error',
      );
    });

    it('should return existing payment with 200 status when payment is duplicated', async () => {
      const payRequestDto = { bookingId: 'booking-id-1' };
      const getPaymentUseCaseOut = new GetPaymentUseCaseOut(mockPaymentEntity);

      jest
        .spyOn(payUseCase, 'execute')
        .mockRejectedValue(new DuplicatedPaymentError('Payment already exists'));
      jest
        .spyOn(getPaymentUseCase, 'execute')
        .mockResolvedValue(getPaymentUseCaseOut);

      await controller.pay(payRequestDto, mockResponse);

      expect(getPaymentUseCase.execute).toHaveBeenCalledWith(
        new GetPaymentUseCaseIn(payRequestDto.bookingId),
      );
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.json).toHaveBeenCalledWith(
        expect.objectContaining({
          id: mockPaymentEntity.id,
          bookingId: mockPaymentEntity.bookingId,
        }),
      );
    });

    it('should rethrow unknown errors', async () => {
      const payRequestDto = { bookingId: 'booking-id-1' };
      const unknownError = new Error('Unknown error');

      jest.spyOn(payUseCase, 'execute').mockRejectedValue(unknownError);

      await expect(controller.pay(payRequestDto, mockResponse)).rejects.toThrow(
        unknownError,
      );
    });
  });
});
