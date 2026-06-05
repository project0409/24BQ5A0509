# Notification System Design & Logging Architecture

This document describes the high-level system design for a scalable, highly available notification delivery system capable of dispatching Push, Email, and SMS notifications, integrated with a central Observability Logging Middleware.

---

## 1. System Requirements

### Functional Requirements
* Support multiple delivery channels: Push notifications (FCM/APNS), Email (SendGrid/SES), SMS (Twilio).
* Priority queueing (critical alerts like OTP vs. bulk marketing newsletters).
* User preference settings (opt-out of marketing, setting quiet hours).
* Delivery status tracking (sent, delivered, failed).

### Non-Functional Requirements
* **High Availability**: Delivery system must continue running if third-party aggregators fail.
* **Low Latency**: Critical notifications (OTPs) delivered in < 5 seconds.
* **Durability & Idempotency**: Zero notification loss, minimal duplicates.
* **Observability**: Reusable middleware logging all lifecycles.

---

## 2. High-Level Architecture Diagram

```mermaid
graph TD
    User([User Application]) -->|Send Notification Request| Gateway[API Gateway]
    Gateway -->|Verify Auth & Rate Limit| Auth[Auth Service]
    Gateway -->|Publish Message| Route[Notification Router / Service]
    Route -->|Fetch Preferences| DB[(User DB / Redis Cache)]
    Route -->|Enqueue| Queue[Message Queue: RabbitMQ / Kafka]
    
    Queue -->|High Priority| OTPWorker[OTP Workers]
    Queue -->|Normal Priority| BulkWorker[Bulk Delivery Workers]
    
    OTPWorker -->|Send Push| PushAPI[Apple Push / FCM]
    OTPWorker -->|Send SMS| TwilioAPI[Twilio Gateway]
    BulkWorker -->|Send Email| MailAPI[SendGrid / Amazon SES]
    
    %% Observability Middleware Integrations
    Route -.->|Log lifecycle| LoggerService[Central Logging Service]
    OTPWorker -.->|Log send status| LoggerService
    BulkWorker -.->|Log queue latency| LoggerService
```

---

## 3. Core Components

### A. API Gateway & Router Service
Handles validation, rate limiting, and authenticates client requests. Evaluates user notification preferences (e.g. if the user disabled SMS) before forwarding requests to the ingestion queues.

### B. Priority Message Queues (Kafka / RabbitMQ)
* **High Priority Queue**: Dedicated to authentication OTP codes, order confirmations, security alerts.
* **Medium Priority Queue**: Direct chat messages, active user events.
* **Low Priority Queue**: Weekly marketing updates, newsletters.

### C. Delivery Workers
Ingest messages from queues asynchronously. Handled in stateless worker processes, easily auto-scaled based on queue depth. They carry out retries with exponential backoff if third-party providers experience downtime.

---

## 4. Observability Middleware Integration

Our reusable `logging_middleware` package is integrated strategically across the backend microservices (`notification_app_be`) and frontend apps (`notification_app_fe`) to provide detailed observability tracing.

### Key Logging Points

| Tier | Level | Package | Trigger Event | Log Message Example |
| :--- | :--- | :--- | :--- | :--- |
| `backend` | `info` | `controller` | Ingesting request | `"Ingested OTP send request for userId=424"` |
| `backend` | `debug` | `cache` | User settings fetch | `"Redis read hit: user:preference:424"` |
| `backend` | `warn` | `middleware` | Latency anomaly | `"SMS delivery took 3400ms exceeding SLA limit"` |
| `backend` | `error` | `handler` | Mismatched inputs | `"Received float, expected string rollNo field"` |
| `backend` | `fatal` | `db` | Broker connection lost | `"Critical database connection failure. Queue halted."` |

---

## 5. Database Schema (Schema Outline)

### User Preferences Table
```sql
CREATE TABLE user_preferences (
    user_id VARCHAR(64) PRIMARY KEY,
    push_enabled BOOLEAN DEFAULT TRUE,
    email_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT FALSE,
    quiet_hours_start TIME,
    quiet_hours_end TIME
);
```

### Notification Logs Table
```sql
CREATE TABLE notification_delivery_logs (
    notification_id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES user_preferences(user_id),
    channel VARCHAR(10) NOT NULL, -- push, email, sms
    priority VARCHAR(10) NOT NULL, -- high, medium, low
    delivery_status VARCHAR(15) DEFAULT 'pending', -- pending, sent, failed
    retry_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
