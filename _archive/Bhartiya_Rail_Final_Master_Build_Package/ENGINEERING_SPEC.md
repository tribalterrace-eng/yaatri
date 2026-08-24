# Engineering Specification

Architecture:

UI
↓
BFF/API routes
↓
Domain services
↓
Mock adapters
↓
Scenario repository

Rules:
- canonical domain contracts;
- no local duplicated types;
- deterministic fixtures;
- idempotent mutations.

Domains:
identity
rail
booking
payment
ticket
journey
food
resolution
assistant
