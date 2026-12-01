# Josefina Eventos

A Next.js web application for managing bookings, services and clients of Josefina Eventos, a party hall in Luanda, Angola.

Clients request a reservation, choose the services they want and get an automatic price estimate. Administrators review each request, accept or refuse it, and manage the calendar and the services offered. Payment is handled online and confirms the booking automatically.

## Tech stack

| Area | Technology |
| :--- | :--- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling and UI | Tailwind CSS, shadcn/ui |
| Database | PostgreSQL with Prisma ORM |
| Authentication | Auth.js (NextAuth) |
| Forms and validation | React Hook Form, Zod |
| Data fetching | TanStack Query |
| Payments | Stripe |
| Emails | Resend |
| Deploy | Vercel |

## Features

| Profile | What it does |
| :--- | :--- |
| Visitor | Browse the venue information and check which dates are free or taken |
| Client | Register, log in, reset the password, request a reservation, pay online, follow the status of each request and cancel it |
| Administrator | Review and accept or refuse requests, create reservations manually, manage the calendar, manage services and prices, view the dashboard |

## Reservation lifecycle

A request goes through these states:

`Em análise` → `Pendente` → `Aprovada`, or `Recusada`, `Expirada` and `Cancelada`.

| Transition | Decided by | Condition |
| :--- | :--- | :--- |
| Submission → Em análise | System | Valid request, at least 48 hours ahead, no schedule conflict |
| Em análise → Pendente | Administrator | Accepted within 24 hours; the client can now pay |
| Em análise → Recusada | Administrator | Refused, with a reason |
| Pendente → Aprovada | System (Stripe webhook) | Payment confirmed within 24 hours; the date is blocked |
| Em análise → Expirada | System | No administrator answer within 24 hours |
| Pendente → Expirada | System | No payment within 24 hours of acceptance |
| Em análise / Pendente → Cancelada | Client | Cancelled before payment is confirmed |

## Business rules

- A reservation must be requested at least 48 hours ahead (Luanda time).
- Two approved reservations cannot overlap on the same date and time slot.
- Only a confirmed payment turns a reservation into `Aprovada`; administrators cannot approve online reservations manually.
- The hall rental is mandatory in every reservation. Extra services (catering, DJ, pool, decoration) are optional.
- Prices are charged per event, per hour or per guest, and the total is always recalculated on the server.
- Clients see only their own reservations; administrators see all of them.

## Validation

**Reservation request**

| Field | Rule |
| :--- | :--- |
| Event name | 5 to 50 characters |
| Date | Valid date, at least 48 hours ahead |
| Event type | One of the available options |
| Start and end time | Valid `HH:mm`; the end must be after the start, on the same day |
| Guests | Whole number from 1 to 200 |
| Services | At least one, and the hall rental is always included |
| Notes | Optional, up to 500 characters |

**Registration**

| Field | Rule | Stored as |
| :--- | :--- | :--- |
| Name | First and last name, letters only (accents allowed), last name with at least 3 letters | Trimmed text |
| Email | Valid email address | Email as typed |
| Phone | 9 digits starting with 9; spaces, hyphens and the `+244` prefix are accepted | `+244XXXXXXXXX` |
| Password | At least 8 characters | Hash, never plain text |
| Confirm password | Must match the password | Not stored |

All rules are validated with Zod on the client and repeated on the server.

## Getting started

Requirements: Node.js 20 or higher and a PostgreSQL database.

```bash
git clone https://github.com/franciscoyg3/josefina-eventos-system.git
cd josefina-eventos
npm install
```
(These steps will only work once the project is complete.)
Create a `.env` file with the database URL, the Auth.js secret, the Stripe keys, the Resend key and the cron secret, then run:

```bash
npx prisma migrate dev
npx prisma db seed     # creates the first administrator and sample services
npm run dev
```

The app runs at `http://localhost:3000`.

## Author

Cláudio Francisco, Luanda, Angola.
