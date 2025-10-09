import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  HttpStatus,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { PaymentGatewayError } from '../application/error/payment-gateway.error';
import {
  GetPaymentUseCase,
  GetPaymentUseCaseIn,
} from '../application/get-payment-use-case';
import { PayUseCase, PayUseCaseIn } from '../application/pay-use-case';
import { DuplicatedPaymentError } from '../domain/error/duplicated-payment.error';
import { BookingNotFoundError } from '../domain/error/booking-not-found.error';
import { PayRequestDto } from './dto/pay-request.dto';
import { PayResponseDto } from './dto/pay-response.dto';

@Controller('/v1/payments')
export class PaymentController {
  constructor(
    private readonly getPaymentUseCase: GetPaymentUseCase,
    private readonly postPaymentUseCase: PayUseCase,
  ) {}

  @Post()
  async pay(@Body() payRequestDto: PayRequestDto, @Res() response: Response) {
    try {
      response
        .status(HttpStatus.CREATED)
        .json(
          PayResponseDto.fromEntity(
            (
              await this.postPaymentUseCase.execute(
                new PayUseCaseIn(payRequestDto.bookingId),
              )
            ).paymentEntity,
          ),
        );
    } catch (error) {
      if (error instanceof BookingNotFoundError) {
        throw new BadRequestException("Booking doesn't exist");
      }

      if (error instanceof PaymentGatewayError) {
        throw new BadGatewayException('Payment gateway error');
      }

      // duplicate payment return the existing payment
      // with 200 OK status
      if (error instanceof DuplicatedPaymentError) {
        response
          .status(HttpStatus.OK) // 200
          .json(
            PayResponseDto.fromEntity(
              (
                await this.getPaymentUseCase.execute(
                  new GetPaymentUseCaseIn(payRequestDto.bookingId),
                )
              ).payment,
            ),
          );
        return;
      }

      throw error;
    }
  }
}
