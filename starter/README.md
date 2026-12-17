# ORD-142 — Order cancellation + status update hardening

## Background

Support has reported two issues:

1. Customers cannot cancel orders through the API.
2. When an order status update fails partway through, the database is left in an inconsistent state.

## Requirements

### 1. Add `POST /api/orders/{id}/cancel`

- Only orders with status `PENDING` may be cancelled.
- On success, set the status to `CANCELLED` and return 200 with `OrderResponse`.
- Order not found: return 404.
- Order not `PENDING`: return 409 with an error message.

### 2. Update `POST /api/orders`

- Return the `OrderResponse` DTO instead of the `Order` entity.
- Reject orders with no items with a 400 response.

### 3. Fix `OrderService.updateStatusAndLog`

- When `logStatusChange` throws, the status update must roll back.

## Getting started

Use JDK 17 or 21 and Maven 3.8+. Open this folder in Cursor. Run `mvn test` from the folder containing `pom.xml`. Expect just `OrderServiceTest.rollbackOnLogFailure` to fail. The suite includes `*IT` integration tests. Run the app with `mvn spring-boot:run`. H2 runs in memory, so restarting the app clears your data.

Example request: `curl -H 'Content-Type: application/json' -d '{"items":[{"sku":"tea","quantity":2}]}' http://localhost:8080/api/orders`

The exception on CANCELLED in the logging helper simulates a storage failure. Preserve it for the rollback test. The new cancellation endpoint is a separate operation and does not require a log entry.
