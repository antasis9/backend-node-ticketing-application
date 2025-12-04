import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { DuplicatedBookingError } from 'src/booking/domain/error/duplicated-booking.error';
import { InsufficientInventoryError } from 'src/theater/domain/error/Insufficient-inventory.error';
import {
  CancelBookingUseCase,
  CancelBookingUseCaseIn,
} from '../application/cancel-booking.use-case';
import { BookingNotFoundError } from '../application/error/booking-not-found.error';
import { CatalogNotFoundError } from '../application/error/catalog-not-found-error';
import {
  GetBookingUseCase,
  GetBookingUseCaseIn,
} from '../application/get-booking.use-case';
import {
  GetBookingsUseCase,
  GetBookingsUseCaseIn,
} from '../application/get-bookings.use-case';
import {
  PostBookingUseCase,
  PostBookingUseCaseIn,
} from '../application/post-booking.use-case';
import { BookingIllegalStateError } from '../domain/error/booking-illegal-state.error';
import { BookingDto } from './dto/booking.dto';
import { CreateBookingRequestDto } from './dto/create-booking-request.dto';
import { CreateBookingResponseDto } from './dto/create-booking-response.dto';
import { GetBookingsResponseDto } from './dto/get-bookings-response.dto';

@Controller()
export class BookingController {
  constructor(
    @Inject()
    private readonly getBookingUseCase: GetBookingUseCase,
    @Inject()
    private readonly getBookingsUseCase: GetBookingsUseCase,
    @Inject()
    private readonly postBookingUseCase: PostBookingUseCase,
    @Inject()
    private readonly cancelBookingUseCase: CancelBookingUseCase,
  ) {}

  @Post('/v1/bookings')
  async booking(
    @Body() createBookingRequestDto: CreateBookingRequestDto,
    @Res() response: Response,
  ) {
    try {
      response
        .status(HttpStatus.CREATED)
        .json(
          CreateBookingResponseDto.fromEntity(
            (
              await this.postBookingUseCase.execute(
                new PostBookingUseCaseIn(
                  createBookingRequestDto.userId,
                  createBookingRequestDto.idempotencyId,
                  createBookingRequestDto.theaterId,
                  createBookingRequestDto.catalogId,
                  createBookingRequestDto.quantity,
                ),
              )
            ).bookingEntity,
          ),
        );
    } catch (error) {
      // duplicate idempotency key return the existing booking
      // with 200 OK status
      if (error instanceof DuplicatedBookingError) {
        response
          .status(HttpStatus.OK) // 200
          .json(
            CreateBookingResponseDto.fromEntity(
              (
                await this.getBookingUseCase.execute(
                  new GetBookingUseCaseIn(
                    createBookingRequestDto.idempotencyId,
                  ),
                )
              ).booking,
            ),
          );

        return;
      }

      if (error instanceof CatalogNotFoundError) {
        throw new NotFoundException(error.message);
      }

      // not enough inventory
      if (error instanceof InsufficientInventoryError) {
        throw new ConflictException(error.message);
      }

      throw error;
    }
  }

  @Get('/v1/users/:userId/bookings')
  async getBookings(
    @Param('userId') userId: string,
  ): Promise<GetBookingsResponseDto> {
    const { bookings } = await this.getBookingsUseCase.execute(
      new GetBookingsUseCaseIn(userId),
    );
    return GetBookingsResponseDto.fromEntity(bookings);
  }

  @Patch('/v1/users/:userId/bookings/:bookingId/cancel')
  async cancelBooking(
    @Param('userId') userId: string,
    @Param('bookingId') bookingId: string,
  ): Promise<BookingDto> {
    try {
      const { booking } = await this.cancelBookingUseCase.execute(
        new CancelBookingUseCaseIn(bookingId, userId),
      );
      return BookingDto.fromEntity(booking);
    } catch (error) {
      if (error instanceof BookingNotFoundError) {
        throw new NotFoundException(error.message);
      }

      if (error instanceof BookingIllegalStateError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }
}
