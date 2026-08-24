# Bhartiya Rail AI --- Architecture

## Goal

Build a realistic proof of concept with deterministic simulated railway
systems.

## Architecture

Frontend ↓ Application Layer ↓ Domain Services ↓ Mock Railway Systems ↓
Storage

## Domains

-   Identity
-   Stations and trains
-   Availability and fare
-   Booking
-   Payment
-   Ticket
-   Journey
-   Food
-   Support
-   Refund
-   Assistant

## State Machines

Booking:

SEARCH → SELECTED → PASSENGERS_ADDED → PAYMENT_PENDING → CONFIRMED

Payment:

PENDING → SUCCESS → FAILED → UNKNOWN → RECONCILED

Journey:

BOOKED → PREPARING → BOARDING → ONBOARD → ARRIVING → COMPLETED

Service:

REQUESTED → ASSIGNED → IN_PROGRESS → COMPLETED

## AI Boundary

AI: - understands intent - explains - navigates - creates approved UI
actions

AI does not: - bypass payment confirmation - cancel without
confirmation - invent railway information
