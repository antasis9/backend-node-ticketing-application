import { Prisma } from '@prisma/client';
import { DuplicatedBookingError } from 'src/booking/domain/error/duplicated-booking.error';
import { PrismaTransactionClient } from 'src/common/infrastructure/prisma-unit-of-work';
import { BookingItemEntity } from '../domain/booking-item.entity';
import { BookingEntity, BookingStatus } from '../domain/booking.entity';
import type { BookingRepository } from '../domain/booking.repository';
import { BookingConcurrencyError } from '../domain/error/booking-concurrency.error';

type BookingWithItems = Prisma.BookingGetPayload<{
  include: { items: true };
}>;

export class BookingRepositoryImpl implements BookingRepository {
  constructor(private prisma: PrismaTransactionClient) {}

  async findById(id: string): Promise<BookingEntity | null> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!booking) {
      return null;
    }

    return this.convertTo(booking);
  }

  async findByUserId(userId: string): Promise<BookingEntity[]> {
    const bookings = await this.prisma.booking.findMany({
      where: { userId },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    });

    return bookings.map((booking) => this.convertTo(booking));
  }

  async findByIdempotencyId(
    idempotencyId: string,
  ): Promise<BookingEntity | null> {
    const booking = await this.prisma.booking.findUnique({
      where: { idempotencyId },
      include: { items: true },
    });

    if (!booking) {
      return null;
    }

    return this.convertTo(booking);
  }

  async insert(bookingEntity: BookingEntity): Promise<BookingEntity> {
    try {
      const insertedEntity = await this.prisma.booking.create({
        data: this.toCreateInput(bookingEntity),
        include: { items: true },
      });

      return this.convertTo(insertedEntity);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new DuplicatedBookingError(
            'Booking with this idempotencyId already exists.',
          );
        }
      }
      throw error;
    }
  }

  async update(bookingEntity: BookingEntity): Promise<BookingEntity> {
    try {
      const updatedEntity = await this.prisma.booking.update({
        where: {
          id: bookingEntity.id,
          version: bookingEntity.version,
        },
        data: {
          status: bookingEntity.status,
          confirmedAt: bookingEntity.confirmedAt ?? undefined,
          expiredAt: bookingEntity.expiredAt ?? undefined,
          cancelledAt: bookingEntity.cancelledAt ?? undefined,
          paymentId: bookingEntity.paymentId ?? undefined,
          version: { increment: 1 },
        },
        include: { items: true },
      });

      return this.convertTo(updatedEntity);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') {
          throw new BookingConcurrencyError(
            'Booking was modified by another process; please reload and retry.',
          );
        }
      }
      throw error;
    }
  }

  private convertTo(booking: BookingWithItems): BookingEntity {
    const entity = new BookingEntity(
      booking.id,
      booking.userId,
      booking.status as BookingStatus,
      booking.idempotencyId,
      booking.createdAt,
      booking.version,
    );
    entity.items = booking.items.map(
      (item) =>
        new BookingItemEntity(
          item.id,
          item.bookingId,
          item.theaterId,
          item.catalogId,
          item.quantity,
          item.price,
          item.createdAt,
        ),
    );

    return entity;
  }

  private toCreateInput(
    booking: BookingEntity,
  ): Prisma.BookingUncheckedCreateInput {
    return {
      id: booking.id,
      version: booking.version,
      userId: booking.userId,
      price: booking.price,
      status: booking.status,
      idempotencyId: booking.idempotencyId,
      createdAt: booking.createdAt ?? undefined,
      confirmedAt: booking.confirmedAt ?? undefined,
      expiredAt: booking.expiredAt ?? undefined,
      cancelledAt: booking.cancelledAt ?? undefined,
      paymentId: booking.paymentId ?? undefined,
      items: {
        create: booking.items.map((item) => ({
          id: item.id,
          theaterId: item.theaterId,
          catalogId: item.catalogId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
    };
  }
}
