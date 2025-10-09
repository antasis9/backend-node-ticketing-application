# Ticketing Backend

This is a backend for concert ticking service.

It is developed with DDD (Domain-Driven Design) with Clean Architecture.


## 🚀 Technical Stack

- **Framework**: NestJS 11.x
- **Language**: TypeScript 5.x
- **Database**: PostgreSQL 18.x, Prisma ORM 6.16.x
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger/OpenAPI
- **Container**: Docker & Docker Compose

## 📋 Requirement

- Node.js 22.x
- Docker & Docker Compose

## 🛠️ How To Run

### 1. Clone Repository

```bash
git clone <repository-url>
```

### 2. Run With Docker (Recommended)

```bash
docker-compose up -d
```

## 🏗️ Project Structure

```
src/
├── app.module.ts                    # Root module wiring all features
├── main.ts                          # Application entry point
├── mock-database-initializer.ts     # Local bootstrap helper for seeded data
├── common/                          # Cross-cutting concerns shared by modules
│   ├── application/
│   ├── domain/
│   ├── infrastructure/
│   └── common.module.ts
└── {module}/                        # Feature module (User, Theater, Payment, Booking)
    ├── adapter/                     # Controllers, DTOs, HTTP layer
    │   ├── dto/
    │   └── *.controller.ts
    ├── application/                 # Use cases and application-level errors/events
    │   ├── error/
    │   ├── event/
    │   └── *-use-case.ts            # Application services
    ├── domain/                      # Domain entities, services, and events
    │   ├── *.entity.ts
    │   ├── *.repository.ts
    │   ├── service/
    │   ├── error/
    │   └── event/
    ├── infrastructure/              # Persistence, gateways, factory implementations
    └── *.module.ts                  # Feature module definition
```

## 📚 API Document

### Swagger UI

- **URL**: http://localhost:3100/docs
- To access this URL, start the server with the `docker-compose up` command.

### Main API Endpoints

#### Booking

- `POST /v1/bookings`
  - Create a new booking
  - Returns the existing booking with `200 OK` when the provided `idempotencyId` was already used
  - Responds with `409 Conflict` for insufficient inventory and `404 Not Found` for an unknown catalog
- `GET /v1/users/{userId}/bookings`
  - Retrieve every booking created by the user

#### Theater

- `GET /v1/theaters`
  - Fetch every registered theater
- `GET /v1/theaters/{theaterId}/catalogs`
  - List the full set of catalogs (shows, seat inventories) for a theater
- `GET /v1/theaters/{theaterId}/catalogs/{catalogId}`
  - Retrieve the details of a single catalog (`404 Not Found` when the catalog is missing)

#### Payment

- `POST /v1/payments`
  - Execute a payment for a booking
  - Returns the existing payment with `200 OK` when the booking was already paid
  - Responds with `400 Bad Request` for an unknown booking and `502 Bad Gateway` for upstream gateway failures

## 🐳 Docker Command

```bash
# Start server
docker-compose up -d

# Kill server
docker-compose down

# Check log of server
docker-compose logs -f [service-name]

# Restart server
docker-compose restart [service-name]
```

## 🔍 Software Architecture

### 1. Functional Requirements

- **Ticket Catalog & Tiers:** VIP, Front Row, GA
    - **Pricing:** VIP = $100, Front Row = $50, GA = $10 (no discounts)
- **Availability:** UI to view all available tickets and quantities per tier
- **Booking:** UI & API to book tickets (1+ quantity per tier).
- **No Double‑Booking:** Two users must not be able to book the **same ticket** at the same time.
- **My Tickets:** UI to view a user’s booked tickets.
- **Global Users:** Users may book from any country (assume a single currency display in USD).

### 2. Non-Function Requirements

- **Availability target:** *four nines* (99.99%) **design intent** — you won’t implement HA multi‑region, but discuss how your design would achieve it.
- **Scale assumptions:** ~1,000 DAU; peak ~500 concurrent users.
- **Performance:** Booking request p95 < 500ms in local environment under modest concurrent load.

### 3. Architecture Pattern

- **Clean Architecture**: Separation of concerns by layer
- **DDD**: Domain-driven design
- **Repository Pattern**: Abstraction of data access
- **Use Case Pattern**: Encapsulation of business logic
- **Port-Adapter Pattern**: Application of the dependency inversion principle

### 4. Domain Bounded Context Map
```mermaid
graph TB

%% Payment Bounded Context
subgraph Payment_Bounded_Context["Payment Bounded Context"]
  P["&lt;Payment&gt;"]
end

%% Booking Bounded Context
subgraph Booking_Bounded_Context["Booking Bounded Context"]
  B["&lt;Booking&gt;"]
  BI["&lt;BookingItem&gt;"]
end

%% Theater Bounded Context
subgraph Theater_Bounded_Context["Theater Bounded Context"]
  T["&lt;Theater&gt;"]
  C["&lt;Catalog&gt;"]
  I["&lt;Inventory&gt;"]
end

%% User Bounded Context
subgraph User_Bounded_Context["User Bounded Context"]
  U["&lt;User&gt;"]
end
```

#### User Bounded Context
- User (Aggregate Root) — manages customer identities, contact details, and any profile information required by downstream contexts.

#### Theater Bounded Context
- Theater (Aggregate Root) — owns venue metadata such as name, location, and operational details.
- Catalog — represents individual shows or seat offerings associated with a theater.
- Inventory — tracks seat availability and enforces allocation rules per catalog entry.

#### Booking Bounded Context
- Booking (Aggregate Root) — orchestrates the reservation lifecycle, including idempotent creation and status transitions.
- Booking Item — captures line-item details for each reserved catalog entry (e.g., seat tier, quantity, price snapshot).

#### Payment Bounded Context
- Payment (Aggregate Root) — handles monetary transactions for confirmed bookings, integrates with payment gateways, and records settlement outcomes.


### 4. Architectural Decision Point
### 4.1. Concurrency
#### Candidate 1. Pessimistic Lock
How to prevent concurrent execution when a user attempts a booking by using a database (or Redis) _lock_
- Pros
  - It is quite simple to implement.
- Cons
  - If there are bugs, it can cause a deadlock.
  - If the transaction doesn't release the lock promptly, it can cause severe performance problems.

#### Candidate 2. Optimistic Lock
Use a version (or updatedAt) field and update rows only if the current version still matches (a compare-and-swap).
- Pros
  - Avoids blocking; high throughput under light contention.
  - Clear conflict detection.
  - Works well horizontally (no central lock service needed).
- Cons
  - Callers must handle retries and backoff.
  - Under heavy contention, many retries can hurt latency.

#### Candidate 3. Database Constraints (compare-and-update) (*Selected*)
Rely on the database engine to enforce invariants atomically. The repository issues a single conditional update that only decrements `availableQuantity` when the row still satisfies `availableQuantity >= quantity`.

- Pros
  - Leverages the database's built-in atomic compare-and-update, so no custom locking layer is needed.
  - Compatible with sharding/replication because the constraint lives with the data.
- Cons
  - Requires every write path to use the guarded update; ad-hoc SQL bypassing it can violate the invariant.
  - Error handling must translate the failed update into domain-level retries or user feedback.

#### ✅ Select 'Candidate 3. Database Constraints (compare-and-update)'
Since this project reserves by catalog (not per seat), optimistic locking would cause frequent conflicts under contention and degrade user experience. Pessimistic locking risks deadlocks and typically performs worse than a conditional compare-and-update. Therefore, we adopt a database-enforced compare-and-update approach: a single atomic update with availableQuantity >= requestedQuantity, backed by a CHECK (availableQuantity >= 0) constraint for invariant safety.

### 4.2. Idempotency

Sometimes, a user can click the 'book' button twice, or a user can execute the payment multiple times. To prevent duplicate booking, we need to apply idempotency.

#### Candidate 1. Prevent double clicks on the user interface
Disable the booking button immediately after the user clicks it so the client cannot submit the same request twice during a short window.

- Pros
  - Straightforward UI safeguard with minimal engineering effort.
  - Gives instant visual feedback that the request is in progress.

- Cons
  - A buggy or compromised client can still trigger multiple requests (e.g., by re-enabling the button or calling the API directly).
  - Network retries or slow responses can prompt impatient users to refresh and resubmit, so the backend still needs idempotency guarantees.


#### Candidate 2. Using unique (idempotency) id
Require every booking or payment request to include a stable `idempotencyId`. Persist the request keyed by this value so that repeated submissions return the first result instead of executing twice.

- Pros
  - Guarantees backend safety even if the client retries, refreshes, or drops/resends requests.
  - Provides a clear audit trail that links duplicate attempts to the same logical operation.
  - Works across multiple services or replicas because the uniqueness constraint lives in the database.

- Cons
  - Clients must generate and consistently reuse the same key for retries; otherwise the protection is bypassed.
  - Versioning changes to the payload may need compatibility handling when an idempotent key is replayed later.

#### ✅ Select 'Candidate 2. Using unique (idempotency) key'
We rely on `idempotencyId` columns (unique indexes) in `Booking` and `Payment` to deduplicate repeated submissions. This keeps the backend authoritative even if the client retries or the network duplicates requests. Combined with compare-and-update inventory checks, it guarantees each logical booking is processed exactly once.


### 4.3. High Availability
To satisfy the non-functional availability goal (four nines, 99.99%), run multiple replicas behind a load balancer so traffic can fail over when an instance disappears. Keeping the application stateless makes horizontal scaling straightforward and lets us deploy on managed orchestration platforms such as Kubernetes or AWS ECS with Fargate.
