# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A concert ticketing backend built with NestJS, implementing Domain-Driven Design (DDD) with Clean Architecture. Handles bookings for concerts with three ticket tiers (VIP, Front Row, General Admission) with concurrency control to prevent double-booking.

**Tech Stack:** NestJS 11.x, TypeScript 5.x, PostgreSQL 18.x, Prisma ORM 6.16.x, Node.js 22.x

## Development Commands

### Docker (Recommended)
```bash
# Start all services (app + postgres)
docker-compose up -d

# View logs
docker-compose logs -f ticketing-application

# Stop all services
docker-compose down

# Restart
docker-compose restart
```

### Local Development
```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate deploy

# Start development server (with watch mode)
npm run start:dev

# Start production server
npm run start:prod
```

### Testing
```bash
# Run all unit tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov

# Run end-to-end tests
npm run test:e2e
```

### Code Quality
```bash
# Lint and auto-fix
npm run lint

# Format code with Prettier
npm run format

# Build the project
npm run build
```

## Architectural Patterns

### Clean Architecture with DDD

The codebase follows strict layered architecture within each bounded context:

```
src/{module}/
├── adapter/           # Controllers, DTOs (HTTP/external interface)
├── application/       # Use cases (application logic), app-level errors/events
├── domain/            # Entities, repository interfaces, domain services, domain errors/events
└── infrastructure/    # Repository implementations, factories, external integrations
```

**Dependency Rule:** Dependencies point inward. Domain has no dependencies. Application depends on domain. Infrastructure depends on domain/application.

### Four Bounded Contexts

1. **User** - Customer identities and profiles
2. **Theater** - Venues, catalogs (shows), and inventory management
3. **Booking** - Reservation lifecycle with idempotent creation
4. **Payment** - Payment processing via external gateways

Each context is isolated with its own aggregate roots, repositories, and business rules.

### Critical Design Patterns

#### Unit of Work Pattern
All database operations that need consistency use `UnitOfWork` to wrap them in a transaction:

```typescript
// Inject UnitOfWork and repository factories
constructor(
  @Inject('UnitOfWork') private readonly unitOfWork: UnitOfWork,
  @Inject('BookingRepositoryFactory') private readonly bookingRepositoryFactory: BookingRepositoryFactory,
) {}

// Use in use case
async execute(input: Input): Promise<Output> {
  return this.unitOfWork.execute(async (transaction) => {
    const repository = this.bookingRepositoryFactory.create(transaction);
    // All operations here use the same transaction
  });
}
```

**Implementation:** `PrismaUnitOfWork` in `src/common/infrastructure/prisma-unit-of-work.ts`

#### Repository Factory Pattern
Repositories are created per-transaction to ensure all operations within a use case share the same transaction context:

- **Domain Layer:** Define repository interface (`BookingRepository`) and factory interface (`BookingRepositoryFactory`)
- **Infrastructure Layer:** Implement repository (`BookingRepositoryImpl`) and factory (`BookingRepositoryFactoryImpl`)
- **Module:** Provide factory in NestJS module as `'BookingRepositoryFactory'`
- **Use Case:** Inject factory, create repository within transaction

**Why:** Ensures transactional consistency without coupling domain layer to infrastructure.

#### Domain Events
Use `DomainEventPublisher` for cross-context communication:

```typescript
@Inject('DomainEventPublisher')
private readonly domainEventPublisher: DomainEventPublisher

// Publish events from domain logic
this.domainEventPublisher.publish(new BookingCreatedEvent(...));
```

Event handlers live in `{module}/application/event/` and are registered via `@EventEmitterModule`.

### Concurrency Control

**Strategy:** Database-enforced compare-and-update (Candidate 3 from architecture decision).

Inventory decrements use atomic SQL with availability checks:
```typescript
await theaterRepository.decreaseCatalogAvailableQuantity(
  theaterId,
  catalogId,
  quantity
);
```

This translates to: `UPDATE catalog SET availableQuantity = availableQuantity - ? WHERE catalogId = ? AND availableQuantity >= ?`

Combined with `CHECK (availableQuantity >= 0)` constraint prevents overselling.

**Why not optimistic locking:** Would cause excessive conflicts under high contention.
**Why not pessimistic locking:** Risk of deadlocks and performance degradation.

### Idempotency

Booking and Payment tables have unique `idempotencyId` columns. Repeated requests with the same ID return the existing record (200 OK) instead of creating duplicates.

**Location:** `src/booking/domain/booking.entity.ts` and `src/payment/domain/payment.entity.ts`

Enforced at database level via `@@unique` constraint in `prisma/schema.prisma`.

## Common Infrastructure

Located in `src/common/`:

- **PrismaService** (`infrastructure/prisma-service.ts`) - Database client singleton
- **PrismaUnitOfWork** (`infrastructure/prisma-unit-of-work.ts`) - Transaction wrapper
- **DomainEventPublisherImpl** (`infrastructure/domain-event-publisher-impl.ts`) - Event publishing
- **IdGeneratorImpl** (`infrastructure/id-generator-impl.ts`) - UUID generation
- **AggregateRoot** (`domain/aggregate-root.ts`) - Base class for domain aggregates

## Module Structure Example

Using Booking module as reference (`src/booking/`):

**Adapter Layer:**
- `booking.controller.ts` - REST endpoints
- `dto/` - Request/response DTOs with validation decorators

**Application Layer:**
- `post-booking.use-case.ts` - Create booking logic
- `get-bookings.use-case.ts` - Query bookings
- `error/` - Application-specific exceptions
- `event/` - Event handlers (e.g., `payment-created.event-handler.ts`)

**Domain Layer:**
- `booking.entity.ts` - Aggregate root with business logic
- `booking-item.entity.ts` - Value object
- `booking.repository.ts` - Repository interface
- `booking.repository.factory.ts` - Factory interface
- `service/booking-creator.ts` - Domain service for creation logic
- `error/` - Domain exceptions

**Infrastructure Layer:**
- `booking.repository-impl.ts` - Prisma-based repository implementation
- `booking.repository.factory-impl.ts` - Factory implementation

**Module Registration:**
- `booking.module.ts` - Wire dependencies, export factory

## API Documentation

Swagger UI available at `http://localhost:3100/docs` when server is running.

Main endpoints:
- `POST /v1/bookings` - Create booking (idempotent)
- `GET /v1/users/{userId}/bookings` - Get user's bookings
- `GET /v1/theaters` - List theaters
- `GET /v1/theaters/{theaterId}/catalogs` - List catalogs for theater
- `POST /v1/payments` - Execute payment (idempotent)

## Key Implementation Details

### Adding a New Use Case

1. Create use case class in `{module}/application/{action}-use-case.ts`
2. Inject `UnitOfWork` and required repository factories
3. Define input/output classes in same file
4. Implement `execute(input): Promise<output>` method
5. Wrap logic in `unitOfWork.execute()`
6. Register in module providers
7. Inject into controller

### Adding a New Domain Service

Domain services encapsulate business logic that doesn't naturally fit in a single entity:

1. Create service in `{module}/domain/service/{name}.ts`
2. Keep it pure - no infrastructure dependencies
3. Inject into use cases that need it
4. Register in module providers

### Working with Transactions

Always use `UnitOfWork.execute()` for operations that need atomicity. Do not create repositories outside of the transaction context.

**Correct:**
```typescript
return this.unitOfWork.execute(async (tx) => {
  const repo = this.factory.create(tx);
  await repo.insert(entity);
});
```

**Incorrect:**
```typescript
const repo = this.factory.create(undefined); // No transaction context
```

### Database Schema Changes

1. Modify `prisma/schema.prisma`
2. Generate migration: `npx prisma migrate dev --name descriptive_name`
3. Migration files in `prisma/migrations/`
4. Deploy: `npx prisma migrate deploy`
5. Update domain entities and repositories to match schema

## Testing Strategy

- Unit tests live alongside source files as `*.spec.ts`
- E2E tests in `/test/` directory
- Test configuration in `package.json` (jest section)
- Root directory for tests is `src/`
- Use `jest.mock()` to mock external dependencies
- For repository tests, mock PrismaClient

## Bootstrap Data

`src/mock-database-initializer.ts` seeds local database with test data. Runs automatically on startup in development when using Docker.
